export class ValidDeleteDto {
  email?: string;
  avatar?: string;
  first_name?: string;
  last_name?: string;
  id?: string;
  validationCode?: string;
}

export class deleteAccountDtoAdmin extends ValidDeleteDto {
  adminName!: string;
  adminAvatar?: string;
}
