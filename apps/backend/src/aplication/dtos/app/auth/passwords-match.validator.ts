import {
  ValidationArguments,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';

@ValidatorConstraint({ name: 'passwordsMatch', async: false })
export class PasswordsMatchConstraint implements ValidatorConstraintInterface {
  validate(confirmPassword: string, args: ValidationArguments): boolean {
    const dto = args.object as { password?: string };
    return typeof confirmPassword === 'string' && confirmPassword === dto.password;
  }

  defaultMessage(): string {
    return 'La confirmación de contraseña no coincide';
  }
}
