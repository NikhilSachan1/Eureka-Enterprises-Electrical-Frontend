import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { LoggerService } from '@core/services';
import { LoadingService, NotificationService } from '@shared/services';
import { IPageHeaderConfig } from '@shared/types';
import { ROUTE_BASE_PATHS, ROUTES } from '@shared/constants';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { McqQuestionService } from '../../services/mcq-question.service';
import {
  MCQ_CSV_COLUMNS,
  MCQ_CSV_TEMPLATE_FILE_NAME,
  MCQ_QUESTION_LIMITS,
  MCQ_QUESTION_MESSAGES,
} from '../../constants';
import { IMcqQuestionImportResponseDto } from '../../types/mcq-question.dto';
import { buildMcqCsvTemplate } from '../../utils/mcq-question.util';

/** Upload a CSV of questions. Nothing is saved unless every row is right. */
@Component({
  selector: 'app-import-mcq-question',
  imports: [PageHeaderComponent, RouterLink],
  templateUrl: './import-mcq-question.component.html',
  styleUrl: './import-mcq-question.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ImportMcqQuestionComponent {
  private readonly mcqQuestionService = inject(McqQuestionService);
  private readonly loadingService = inject(LoadingService);
  private readonly notificationService = inject(NotificationService);
  private readonly logger = inject(LoggerService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly pageHeaderConfig: Partial<IPageHeaderConfig> = {
    title: 'Import Questions',
    subtitle:
      'Add many questions at once from a CSV file. Questions already in the bank are skipped.',
    showGoBackButton: true,
  };
  protected readonly columns = MCQ_CSV_COLUMNS;
  protected readonly listLink = [
    '/',
    ROUTE_BASE_PATHS.RECRUITMENT.BASE,
    ROUTE_BASE_PATHS.RECRUITMENT.MCQ_QUESTION,
    ROUTES.RECRUITMENT.MCQ_QUESTION.LIST,
  ];

  protected readonly fileName = signal<string | null>(null);
  protected readonly fileSizeLabel = signal<string>('');
  protected readonly isImporting = signal(false);
  protected readonly result = signal<IMcqQuestionImportResponseDto | null>(
    null
  );
  private csvText: string | null = null;

  protected downloadTemplate(): void {
    const blob = new Blob([buildMcqCsvTemplate()], {
      type: 'text/csv;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = MCQ_CSV_TEMPLATE_FILE_NAME;
    link.click();
    URL.revokeObjectURL(url);
  }

  protected onFileChosen(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    this.result.set(null);
    if (!file) {
      return;
    }
    if (!file.name.toLowerCase().endsWith('.csv')) {
      this.notificationService.error(MCQ_QUESTION_MESSAGES.ERROR.FILE_TYPE);
      return;
    }
    if (file.size > MCQ_QUESTION_LIMITS.IMPORT_MAX_BYTES) {
      this.notificationService.error(MCQ_QUESTION_MESSAGES.ERROR.FILE_SIZE);
      return;
    }
    file
      .text()
      .then(text => {
        this.csvText = text;
        this.fileName.set(file.name);
        this.fileSizeLabel.set(
          `${Math.max(1, Math.round(file.size / 1024))} KB`
        );
      })
      .catch((error: unknown) => {
        this.logger.error('Could not read the CSV file', error);
        this.notificationService.error(MCQ_QUESTION_MESSAGES.ERROR.FILE_READ);
      });
  }

  protected clearFile(): void {
    this.csvText = null;
    this.fileName.set(null);
    this.result.set(null);
  }

  protected import(): void {
    if (!this.csvText) {
      return;
    }
    this.isImporting.set(true);
    this.loadingService.show(MCQ_QUESTION_MESSAGES.LOADING.IMPORT);
    this.mcqQuestionService
      .importQuestions({ csv: this.csvText })
      .pipe(
        finalize(() => {
          this.isImporting.set(false);
          this.loadingService.hide();
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: result => {
          this.result.set(result);
          if (result.errors.length) {
            this.notificationService.error(result.message);
            return;
          }
          this.notificationService.success(result.message);
          this.csvText = null;
          this.fileName.set(null);
        },
        error: (error: unknown) => {
          this.logger.error('MCQ import failed', error);
          this.notificationService.error(MCQ_QUESTION_MESSAGES.ERROR.IMPORT);
        },
      });
  }
}
