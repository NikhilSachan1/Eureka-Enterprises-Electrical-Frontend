import { IEmployeeIdCardGetResponseDto } from './employee.dto';

export interface IEmployeeIdCardImageSources {
  card: IEmployeeIdCardGetResponseDto;
  qrCanvas: HTMLCanvasElement;
  photo: HTMLImageElement | null;
  logo: HTMLImageElement | null;
}

export interface IEmployeeIdCardDetail {
  label: string;
  value: string;
}

export interface IPublicEmployeeRow {
  label: string;
  value: string;
}
