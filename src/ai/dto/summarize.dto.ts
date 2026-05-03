import { IsIn, IsOptional } from 'class-validator';

export class SummarizeDto {
  @IsOptional()
  @IsIn(['short', 'medium', 'detailed'])
  maxLength?: 'short' | 'medium' | 'detailed';
}
