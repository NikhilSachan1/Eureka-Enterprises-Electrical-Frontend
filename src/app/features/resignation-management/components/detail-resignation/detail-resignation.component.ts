import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { DRAWER_DATA } from '@shared/constants/drawer.constants';
import { IResignationDrawerData } from '../../types/resignation.interface';
import { CardResignationComponent } from '../card-resignation/card-resignation.component';

/** HR's drawer: one employee's resignation with its history and letter. */
@Component({
  selector: 'app-detail-resignation',
  imports: [CardResignationComponent],
  templateUrl: './detail-resignation.component.html',
  styleUrl: './detail-resignation.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DetailResignationComponent {
  protected readonly resignation = (
    inject(DRAWER_DATA) as IResignationDrawerData
  ).resignation;
}
