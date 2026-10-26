import { useFormik, type FormikConfig, type FormikValues } from "formik";
import { useState, type ReactNode } from "react";
import { LoaderCircle } from "lucide-react";
import * as Yup from "yup";
import { Button } from "../buttons/Buttons";
import { HeaderSection } from "../HeaderSection";
import { useRoles } from "../../features/users/add-admin/hook/useAdmin";

export interface FieldConfig {
  name: string;
  label: string;
  type: "text" | "email" | "password" | "multiline" | "select";
  icon?: ReactNode;
  multiline?: boolean;
  rows?: number;
}

export interface SectionConfig {
  title: string;
  icon?: ReactNode;
  fields: FieldConfig[];
}

export interface SideInfoItem {
  title: string;
  icon?: ReactNode;
  description: string | string[];
  color?: string;
}

type CustomButtonProps = React.ComponentProps<typeof Button> & {
  loading?: boolean;
};

export interface ReusableFormProps<Values extends FormikValues> {
  title: string;
  description?: string;
  sections: SectionConfig[];
  sideInfo?: SideInfoItem[];
  validationSchema: Yup.ObjectSchema<any>;
  initialValues: Values;
  onSubmit: (values: Values) => void;
  termsText?: ReactNode;
  submitButtonProps?: CustomButtonProps;
}

const fieldClass =
  "block w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 disabled:cursor-not-allowed disabled:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100";

export function ReusableForm<Values extends FormikValues>({
  title,
  description,
  sections,
  sideInfo,
  validationSchema,
  initialValues,
  onSubmit,
  submitButtonProps,
}: ReusableFormProps<Values>) {
  const [showPassword, setShowPassword] = useState(false);
  const formikConfig: FormikConfig<Values> = { initialValues, validationSchema, onSubmit };
  const formik = useFormik(formikConfig);
  const { data: roles, isLoading: rolesLoading } = useRoles();
  const roleOptions = roles?.map((role) => ({ label: role.name, value: role.id })) ?? [];

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8">
      <div className="space-y-6">
        <HeaderSection
          title={title}
          description={description ?? "Completa los datos del nuevo usuario"}
        />
        <div className="flex flex-col gap-8 md:flex-row-reverse">
          {sideInfo && (
            <aside className="w-full shrink-0 space-y-5 rounded-xl border border-slate-200 bg-slate-50 p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 md:w-80">
              {sideInfo.map((item, index) => (
                <div key={index} className={index > 0 ? "border-t border-slate-200 pt-5 dark:border-slate-700" : ""}>
                  <h2 className="mb-2 flex items-center gap-2 font-semibold text-blue-700 dark:text-blue-300">
                    {item.icon}
                    {item.title}
                  </h2>
                  {Array.isArray(item.description) ? (
                    <ul className="list-disc space-y-1 pl-5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {item.description.map((line, i) => <li key={i}>{line}</li>)}
                    </ul>
                  ) : (
                    <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">{item.description}</p>
                  )}
                </div>
              ))}
            </aside>
          )}
          <div className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white p-6 shadow-md dark:border-slate-800 dark:bg-slate-950 sm:p-8">
            <h2 className="mb-8 text-center text-xl font-bold text-slate-900 dark:text-slate-100">
              Registro de usuario
            </h2>
            <form onSubmit={formik.handleSubmit} noValidate>
              {sections.map((section, sectionIndex) => (
                <section
                  key={sectionIndex}
                  className={sectionIndex < sections.length - 1 ? "mb-8 border-b border-slate-200 pb-8 dark:border-slate-800" : "mb-8"}
                >
                  <h3 className="mb-5 flex items-center gap-3 rounded-lg border-l-4 border-blue-600 bg-blue-50 p-3 text-lg font-semibold text-slate-900 dark:bg-slate-900 dark:text-slate-100">
                    {section.icon}
                    {section.title}
                  </h3>
                  <div className="grid grid-cols-1 gap-5 px-1 sm:grid-cols-2">
                    {section.fields.map((field) => {
                      const isInvalid = Boolean(formik.touched[field.name] && formik.errors[field.name]);
                      const errorText = isInvalid ? String(formik.errors[field.name]) : undefined;
                      const commonProps = {
                        id: field.name,
                        name: field.name,
                        value: formik.values[field.name] ?? "",
                        onChange: formik.handleChange,
                        onBlur: formik.handleBlur,
                        "aria-invalid": isInvalid,
                        "aria-describedby": errorText ? `${field.name}-error` : undefined,
                      };
                      const isMultiline = field.multiline || field.type === "multiline";
                      return (
                        <div key={field.name} className={isMultiline ? "min-w-0 sm:col-span-2" : "min-w-0"}>
                          <label htmlFor={field.name} className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
                            {field.label}
                          </label>
                          <div className="relative">
                            {field.icon && (
                              <span aria-hidden="true" className="pointer-events-none absolute left-3 top-3 text-blue-600 dark:text-blue-300">
                                {field.icon}
                              </span>
                            )}
                            {field.type === "select" && field.name === "role" ? (
                              <select {...commonProps} disabled={rolesLoading || roleOptions.length === 0} className={`${fieldClass} ${field.icon ? "pl-10" : ""}`}>
                                <option value="">{rolesLoading ? "Cargando roles..." : roleOptions.length === 0 ? "No hay roles disponibles" : "Seleccione un rol"}</option>
                                {roleOptions.map((option) => (
                                  <option key={option.value} value={option.value}>{option.label}</option>
                                ))}
                              </select>
                            ) : isMultiline ? (
                              <textarea {...commonProps} rows={field.rows ?? 3} className={`${fieldClass} ${field.icon ? "pl-10" : ""}`} />
                            ) : (
                              <input
                                {...commonProps}
                                type={field.type === "password" ? (showPassword ? "text" : "password") : field.type === "email" ? "email" : "text"}
                                className={`${fieldClass} ${field.icon ? "pl-10" : ""}`}
                              />
                            )}
                          </div>
                          {errorText && (
                            <p id={`${field.name}-error`} role="alert" className="mt-1 text-xs text-red-600 dark:text-red-400">
                              {errorText}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                  {section.fields.some((field) => field.type === "password") && (
                    <label className="mt-5 inline-flex cursor-pointer items-center gap-2 px-1 text-sm text-slate-700 dark:text-slate-200">
                      <input
                        type="checkbox"
                        checked={showPassword}
                        onChange={(event) => setShowPassword(event.target.checked)}
                        className="size-4 accent-blue-600"
                      />
                      Mostrar contraseñas
                    </label>
                  )}
                </section>
              ))}
              <div className="border-t border-slate-200 pt-6 text-center dark:border-slate-800">
                <Button
                  type="submit"
                  disabled={submitButtonProps?.disabled || submitButtonProps?.loading || !formik.isValid}
                >
                  {submitButtonProps?.loading ? (
                    <span className="inline-flex items-center gap-2">
                      <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />
                      Enviando...
                    </span>
                  ) : (
                    "Guardar usuario"
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
