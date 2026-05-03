import { IsString, IsOptional } from 'class-validator';

export class TranslateDto {
  @IsString()
  targetLanguage: string;

  @IsOptional()
  @IsString()
  sourceLanguage?: string;
}
