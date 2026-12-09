import { Type } from 'class-transformer';
import {
  IsInt,
  IsNotEmpty,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export class CiAuditDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(90_000)
  diff!: string;

  /** "owner/repo", for example "acme/payments". */
  @IsString()
  @Matches(/^[\w.-]+\/[\w.-]+$/, {
    message: 'repoName must look like owner/repo',
  })
  repoName!: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(1_000_000)
  prNumber!: number;
}
