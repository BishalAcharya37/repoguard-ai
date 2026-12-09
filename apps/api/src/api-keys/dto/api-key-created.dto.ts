export class ApiKeyCreatedDto {
  id!: string;
  prefix!: string;
  createdAt!: Date;
  /** The full key. It is returned once and never stored. */
  key!: string;
}
