import { inject, Injectable } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { ApiService } from '@core/services/api.service';
import { LoggerService } from '@core/services/logger.service';
import { API_ROUTES } from '@core/constants/api.constants';
import { DROPDOWN_OPTION_CONFIGURATION_KEY } from '@shared/config';
import {
  IDropdownOptionAddRequestDto,
  IDropdownOptionAddResponseDto,
} from '@shared/types';
import {
  DropdownOptionAddRequestSchema,
  DropdownOptionAddResponseSchema,
} from '@shared/schemas/dropdown-option.schema';
import { AppConfigurationService } from './app-configuration/app-configuration.service';

/** Adds a missing option (bank, city, designation, unit…) to its dropdown, then reloads that dropdown everywhere. */
@Injectable({
  providedIn: 'root',
})
export class DropdownOptionService {
  private readonly apiService = inject(ApiService);
  private readonly logger = inject(LoggerService);
  private readonly appConfigurationService = inject(AppConfigurationService);

  addOption(
    payload: IDropdownOptionAddRequestDto
  ): Observable<IDropdownOptionAddResponseDto> {
    this.logger.logUserAction('Add Dropdown Option Request', payload);

    return this.apiService
      .postValidated(
        API_ROUTES.SETTINGS.CONFIGURATION.SETTING.ADD_OPTION,
        {
          request: DropdownOptionAddRequestSchema,
          response: DropdownOptionAddResponseSchema,
        },
        payload
      )
      .pipe(
        tap(response => {
          this.logger.logUserAction('Add Dropdown Option Response', response);
          this.appConfigurationService.invalidateConfigurationDropdowns([
            DROPDOWN_OPTION_CONFIGURATION_KEY[payload.kind],
          ]);
        })
      );
  }
}
