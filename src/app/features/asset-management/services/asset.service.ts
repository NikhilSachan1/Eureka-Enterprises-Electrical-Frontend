import { inject, Injectable } from '@angular/core';
import { ApiService, LoggerService } from '@core/services';
import {
  IActionAssetFormDto,
  IActionAssetResponseDto,
  IAssetAddFormDto,
  IAssetAddResponseDto,
  IAssetDeleteFormDto,
  IAssetDeleteResponseDto,
  IAssetDetailGetFormDto,
  IAssetDetailGetResponseDto,
  IAssetEditFormDto,
  IAssetEditResponseDto,
  IAssetEventHistoryGetFormDto,
  IAssetEventHistoryGetResponseDto,
  IAssetExportReportFormDto,
  IAssetExportReportResponseDto,
  IAssetGetFormDto,
  IAssetGetResponseDto,
  ILostRecoveryAssetResponseDto,
  IMarkLostAssetFormDto,
  IMarkRecoveredAssetFormDto,
  IOffsiteAssetFormDto,
} from '../types/asset.dto';
import { catchError, Observable, tap, throwError } from 'rxjs';
import { API_ROUTES } from '@core/constants';
import {
  ActionAssetRequestSchema,
  ActionAssetResponseSchema,
  AssetAddRequestSchema,
  AssetAddResponseSchema,
  AssetDeleteRequestSchema,
  AssetDeleteResponseSchema,
  AssetDetailGetResponseSchema,
  AssetEditRequestSchema,
  AssetEditResponseSchema,
  AssetEventHistoryGetRequestSchema,
  AssetEventHistoryGetResponseSchema,
  AssetExportReportRequestSchema,
  AssetExportReportResponseSchema,
  AssetGetRequestSchema,
  AssetGetResponseSchema,
  LostRecoveryAssetResponseSchema,
  MarkLostAssetRequestSchema,
  MarkRecoveredAssetRequestSchema,
  OffsiteAssetRequestSchema,
} from '../schemas';

@Injectable({
  providedIn: 'root',
})
export class AssetService {
  private readonly logger = inject(LoggerService);
  private readonly apiService = inject(ApiService);

  addAsset(formData: IAssetAddFormDto): Observable<IAssetAddResponseDto> {
    this.logger.logUserAction('Add Asset Request');

    return this.apiService
      .postValidated(
        API_ROUTES.ASSET.ADD,
        {
          response: AssetAddResponseSchema,
          request: AssetAddRequestSchema,
        },
        formData,
        { multipart: true }
      )
      .pipe(
        tap((response: IAssetAddResponseDto) => {
          this.logger.logUserAction('Add Asset Response', response);
        }),
        catchError(error => {
          if (error?.name === 'ZodError') {
            this.logger.logDtoValidationErrors('Add Asset Error', error);
          } else {
            this.logger.logUserAction('Add Asset Error', error);
          }
          return throwError(() => error);
        })
      );
  }

  editAsset(
    formData: IAssetEditFormDto,
    assetId: string
  ): Observable<IAssetEditResponseDto> {
    this.logger.logUserAction('Edit Asset Request');

    return this.apiService
      .patchValidated(
        API_ROUTES.ASSET.EDIT(assetId),
        {
          response: AssetEditResponseSchema,
          request: AssetEditRequestSchema,
        },
        formData,
        { multipart: true }
      )
      .pipe(
        tap((response: IAssetEditResponseDto) => {
          this.logger.logUserAction('Edit Asset Response', response);
        }),
        catchError(error => {
          if (error?.name === 'ZodError') {
            this.logger.logDtoValidationErrors('Edit Asset Error', error);
          } else {
            this.logger.logUserAction('Edit Asset Error', error);
          }
          return throwError(() => error);
        })
      );
  }

  deleteAsset(
    formData: IAssetDeleteFormDto
  ): Observable<IAssetDeleteResponseDto> {
    this.logger.logUserAction('Delete Asset Request');

    return this.apiService
      .deleteValidated(
        API_ROUTES.ASSET.DELETE,
        {
          response: AssetDeleteResponseSchema,
          request: AssetDeleteRequestSchema,
        },
        formData
      )
      .pipe(
        tap((response: IAssetDeleteResponseDto) => {
          this.logger.logUserAction('Delete Asset Response', response);
        }),
        catchError(error => {
          if (error?.name === 'ZodError') {
            this.logger.logDtoValidationErrors('Delete Asset Error', error);
          } else {
            this.logger.logUserAction('Delete Asset Error', error);
          }
          return throwError(() => error);
        })
      );
  }

  actionAsset(
    formData: IActionAssetFormDto
  ): Observable<IActionAssetResponseDto> {
    this.logger.logUserAction('Action Asset Request');

    return this.apiService
      .postValidated(
        API_ROUTES.ASSET.ACTION,
        {
          response: ActionAssetResponseSchema,
          request: ActionAssetRequestSchema,
        },
        formData,
        { multipart: true }
      )
      .pipe(
        tap((response: IActionAssetResponseDto) => {
          this.logger.logUserAction('Action Asset Response', response);
        }),
        catchError(error => {
          if (error?.name === 'ZodError') {
            this.logger.logDtoValidationErrors('Action Asset Error', error);
          } else {
            this.logger.logUserAction('Action Asset Error', error);
          }
          return throwError(() => error);
        })
      );
  }

  /** Send for repair or to an external party, or mark it back; the details go as event metadata. */
  offsiteAssetAction(
    formData: IOffsiteAssetFormDto
  ): Observable<IActionAssetResponseDto> {
    this.logger.logUserAction('Offsite Asset Action Request');

    return this.apiService
      .postValidated(
        API_ROUTES.ASSET.ACTION,
        {
          response: ActionAssetResponseSchema,
          request: OffsiteAssetRequestSchema,
        },
        formData,
        { multipart: true }
      )
      .pipe(
        tap((response: IActionAssetResponseDto) => {
          this.logger.logUserAction('Offsite Asset Action Response', response);
        }),
        catchError(error => {
          if (error?.name === 'ZodError') {
            this.logger.logDtoValidationErrors(
              'Offsite Asset Action Error',
              error
            );
          } else {
            this.logger.logUserAction('Offsite Asset Action Error', error);
          }
          return throwError(() => error);
        })
      );
  }

  getAssetList(params?: IAssetGetFormDto): Observable<IAssetGetResponseDto> {
    this.logger.logUserAction('Get Asset List Request');

    return this.apiService
      .getValidated(
        API_ROUTES.ASSET.LIST,
        {
          response: AssetGetResponseSchema,
          request: AssetGetRequestSchema,
        },
        params
      )
      .pipe(
        tap((response: IAssetGetResponseDto) => {
          this.logger.logUserAction('Get Asset List Response', response);
        }),
        catchError(error => {
          if (error?.name === 'ZodError') {
            this.logger.logDtoValidationErrors('Get Asset List Error', error);
          } else {
            this.logger.logUserAction('Get Asset List Error', error);
          }
          return throwError(() => error);
        })
      );
  }

  getAssetDetailById(
    params: IAssetDetailGetFormDto
  ): Observable<IAssetDetailGetResponseDto> {
    this.logger.logUserAction('Get Asset Detail By Id Request');

    return this.apiService
      .getValidated(
        API_ROUTES.ASSET.GET_ASSET_BY_ID(params.assetId),
        {
          response: AssetDetailGetResponseSchema,
        },
        params
      )
      .pipe(
        tap((response: IAssetDetailGetResponseDto) => {
          this.logger.logUserAction(
            'Get Asset Detail By Id Response',
            response
          );
        }),
        catchError(error => {
          if (error?.name === 'ZodError') {
            this.logger.logDtoValidationErrors(
              'Get Asset Detail By Id Error',
              error
            );
          } else {
            this.logger.logUserAction('Get Asset Detail By Id Error', error);
          }
          return throwError(() => error);
        })
      );
  }

  getPublicAssetById(
    assetMasterId: string
  ): Observable<IAssetDetailGetResponseDto> {
    this.logger.logUserAction('Get Public Asset Detail Request');

    return this.apiService
      .getValidated(API_ROUTES.ASSET.GET_PUBLIC_ASSET_BY_ID(assetMasterId), {
        response: AssetDetailGetResponseSchema,
      })
      .pipe(
        tap((response: IAssetDetailGetResponseDto) => {
          this.logger.logUserAction(
            'Get Public Asset Detail Response',
            response
          );
        }),
        catchError(error => {
          if (error?.name === 'ZodError') {
            this.logger.logDtoValidationErrors(
              'Get Public Asset Detail Error',
              error
            );
          } else {
            this.logger.logUserAction('Get Public Asset Detail Error', error);
          }
          return throwError(() => error);
        })
      );
  }

  getAssetEventHistory(
    params: IAssetEventHistoryGetFormDto,
    assetId: string
  ): Observable<IAssetEventHistoryGetResponseDto> {
    this.logger.logUserAction('Get Asset Event History Request');

    return this.apiService
      .getValidated(
        API_ROUTES.ASSET.GET_ASSET_EVENT_HISTORY(assetId),
        {
          response: AssetEventHistoryGetResponseSchema,
          request: AssetEventHistoryGetRequestSchema,
        },
        params
      )
      .pipe(
        tap((response: IAssetEventHistoryGetResponseDto) => {
          this.logger.logUserAction(
            'Get Asset Event History Response',
            response
          );
        }),
        catchError(error => {
          if (error?.name === 'ZodError') {
            this.logger.logDtoValidationErrors(
              'Get Asset Event History Error',
              error
            );
          } else {
            this.logger.logUserAction('Get Asset Event History Error', error);
          }
          return throwError(() => error);
        })
      );
  }

  exportAssetReportPdf(
    formData: IAssetExportReportFormDto
  ): Observable<IAssetExportReportResponseDto> {
    this.logger.logUserAction('Export Asset Report Request');

    return this.apiService
      .postValidated(
        API_ROUTES.ASSET.REPORT_PDF,
        {
          response: AssetExportReportResponseSchema,
          request: AssetExportReportRequestSchema,
        },
        formData
      )
      .pipe(
        tap((response: IAssetExportReportResponseDto) => {
          this.logger.logUserAction('Export Asset Report Response', response);
        }),
        catchError(error => {
          if (error?.name === 'ZodError') {
            this.logger.logDtoValidationErrors(
              'Export Asset Report Error',
              error
            );
          } else {
            this.logger.logUserAction('Export Asset Report Error', error);
          }
          return throwError(() => error);
        })
      );
  }

  markAssetLost(
    assetId: string,
    formData: IMarkLostAssetFormDto
  ): Observable<ILostRecoveryAssetResponseDto> {
    this.logger.logUserAction('Mark Asset Lost Request');

    return this.apiService
      .postValidated(
        API_ROUTES.ASSET.MARK_LOST(assetId),
        {
          response: LostRecoveryAssetResponseSchema,
          request: MarkLostAssetRequestSchema,
        },
        formData,
        { multipart: true }
      )
      .pipe(
        tap((response: ILostRecoveryAssetResponseDto) => {
          this.logger.logUserAction('Mark Asset Lost Response', response);
        }),
        catchError(error => {
          if (error?.name === 'ZodError') {
            this.logger.logDtoValidationErrors('Mark Asset Lost Error', error);
          } else {
            this.logger.logUserAction('Mark Asset Lost Error', error);
          }
          return throwError(() => error);
        })
      );
  }

  markAssetRecovered(
    assetId: string,
    formData: IMarkRecoveredAssetFormDto
  ): Observable<ILostRecoveryAssetResponseDto> {
    this.logger.logUserAction('Mark Asset Recovered Request');

    return this.apiService
      .postValidated(
        API_ROUTES.ASSET.MARK_RECOVERED(assetId),
        {
          response: LostRecoveryAssetResponseSchema,
          request: MarkRecoveredAssetRequestSchema,
        },
        formData,
        { multipart: true }
      )
      .pipe(
        tap((response: ILostRecoveryAssetResponseDto) => {
          this.logger.logUserAction('Mark Asset Recovered Response', response);
        }),
        catchError(error => {
          if (error?.name === 'ZodError') {
            this.logger.logDtoValidationErrors(
              'Mark Asset Recovered Error',
              error
            );
          } else {
            this.logger.logUserAction('Mark Asset Recovered Error', error);
          }
          return throwError(() => error);
        })
      );
  }
}
