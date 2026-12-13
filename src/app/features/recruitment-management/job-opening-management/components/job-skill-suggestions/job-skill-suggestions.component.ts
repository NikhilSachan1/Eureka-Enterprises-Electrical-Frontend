import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  input,
  OnInit,
  signal,
} from '@angular/core';
import { AbstractControl } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { JOB_SKILL_SUGGESTIONS } from '../../constants';

/** Common skills under the Skills field: a tap adds the skill to the field. */
@Component({
  selector: 'app-job-skill-suggestions',
  templateUrl: './job-skill-suggestions.component.html',
  styleUrl: './job-skill-suggestions.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class JobSkillSuggestionsComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);

  /** The Skills form control (a list of skill names). */
  readonly control = input.required<AbstractControl>();

  protected readonly suggestions = JOB_SKILL_SUGGESTIONS;
  private readonly selectedSkills = signal<string[]>([]);

  ngOnInit(): void {
    const control = this.control();
    this.selectedSkills.set(this.readSkills(control.value));
    control.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(value => this.selectedSkills.set(this.readSkills(value)));
  }

  protected isAdded(skill: string): boolean {
    const key = skill.toLowerCase();
    return this.selectedSkills().some(added => added.toLowerCase() === key);
  }

  protected addSkill(skill: string): void {
    if (this.isAdded(skill)) {
      return;
    }
    const control = this.control();
    control.setValue([...this.readSkills(control.value), skill]);
    control.markAsDirty();
  }

  private readSkills(value: unknown): string[] {
    return Array.isArray(value)
      ? value.filter((skill): skill is string => typeof skill === 'string')
      : [];
  }
}
