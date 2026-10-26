import {
  Box,
  Card,
  CardContent,
  Checkbox,
  Container,
  Divider,
  FormControlLabel,
  InputAdornment,
  Paper,
  Stack,
  TextField,
  Typography,
  useTheme,
  CircularProgress,
  alpha,
} from "@mui/material";
import { useFormik, type FormikConfig, type FormikValues } from "formik";
import { useState, type ReactNode } from "react";
import * as Yup from "yup";
import { Button } from "../buttons/Buttons";
import { HeaderSection } from "../HeaderSection";

// Tipos de configuración
export interface FieldConfig {
  name: string;
  label: string;
  type: "text" | "email" | "password" | "multiline";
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

export function ReusableForm<Values extends FormikValues>({
  title,
  sections,
  sideInfo,
  validationSchema,
  initialValues,
  onSubmit,
  submitButtonProps,
}: ReusableFormProps<Values>) {
  const theme = useTheme();
  const [showPassword, setShowPassword] = useState(false);

  const formikConfig: FormikConfig<Values> = {
    initialValues,
    validationSchema,
    onSubmit,
  };

  const formik = useFormik(formikConfig);

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Stack spacing={3}>
        <HeaderSection
          title={title}
          actions={
            <Typography variant="subtitle2" color="text.secondary">
              Complete el formulario para registrar un nuevo administrador
              externo
            </Typography>
          }
        />

        <Box
          sx={{
            display: "flex",
            gap: 4,
            flexDirection: { xs: "column", md: "row-reverse" },
          }}
        >
          {sideInfo && (
            <Paper
              elevation={1}
              sx={{
                p: 3,
                width: { md: 320 },
                flexShrink: 0,
                borderRadius: 3,
                background: `linear-gradient(135deg, ${alpha(
                  theme.palette.primary.dark,
                  0.05
                )} 0%, ${alpha(theme.palette.background.paper, 0.8)} 100%)`,
                border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
              }}
            >
              <Stack spacing={3}>
                {sideInfo.map((item, idx) => (
                  <Box key={idx}>
                    <Typography
                      variant="subtitle1"
                      fontWeight="600"
                      gutterBottom
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                        color: item.color || "text.primary",
                        fontSize: "1rem",
                      }}
                    >
                      {item.icon}
                      {item.title}
                    </Typography>

                    {Array.isArray(item.description) ? (
                      <Box component="ul" sx={{ pl: 2.5, mt: 1.5, mb: 0 }}>
                        {item.description.map((line, i) => (
                          <Typography
                            component="li"
                            variant="body2"
                            key={i}
                            sx={{
                              color: "text.secondary",
                              lineHeight: 1.6,
                              mb: 0.5,
                            }}
                          >
                            {line}
                          </Typography>
                        ))}
                      </Box>
                    ) : (
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ lineHeight: 1.6 }}
                      >
                        {item.description}
                      </Typography>
                    )}
                    {idx < sideInfo.length - 1 && (
                      <Divider sx={{ my: 2, opacity: 0.5 }} />
                    )}
                  </Box>
                ))}
              </Stack>
            </Paper>
          )}
          <Card
            sx={{
              flexGrow: 1,
              boxShadow: 3,
              borderRadius: 3,
              background: `linear-gradient(135deg, ${alpha(
                theme.palette.primary.dark,
                0.05
              )} 0%, ${alpha(theme.palette.background.paper, 0.8)} 100%)`,
              transition: "all 0.3s ease-in-out",
              "&:hover": {
                boxShadow: 4,
              },
            }}
          >
            <CardContent sx={{ p: 4 }}>
              <Typography
                variant="h5"
                align="center"
                gutterBottom
                sx={{
                  mb: 4,
                  fontWeight: "700",
                  color: "text.primary",
                }}
              >
                Registro de Administrador Externo
              </Typography>

              <form onSubmit={formik.handleSubmit}>
                {sections.map((section, sIdx) => (
                  <Box
                    key={sIdx}
                    sx={{
                      mb: 4,
                      pb: 3,
                      borderBottom:
                        sIdx < sections.length - 1
                          ? `1px solid ${alpha(theme.palette.divider, 0.1)}`
                          : "none",
                    }}
                  >
                    <Typography
                      variant="subtitle1"
                      sx={{
                        mb: 2.5,
                        display: "flex",
                        alignItems: "center",
                        gap: 1.5,
                        color: "text.primary",
                        fontWeight: "600",
                        fontSize: "1.1rem",
                        padding: 1.5,
                        borderRadius: 2,
                        background: alpha(theme.palette.primary.dark, 0.04),
                        borderLeft: `4px solid ${theme.palette.primary.dark}`,
                      }}
                    >
                      {section.icon && (
                        <Box
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            color: theme.palette.primary.dark,
                          }}
                        >
                          {section.icon}
                        </Box>
                      )}
                      {section.title}
                    </Typography>

                    <Box
                      sx={{
                        display: "flex",
                        flexWrap: "wrap",
                        gap: 2.5,
                        px: 1,
                      }}
                    >
                      {section.fields.map((field) => (
                        <TextField
                          key={field.name}
                          size="medium"
                          sx={{
                            flex: field.multiline ? "1 1 100%" : "1 1 45%",
                            minWidth: 240,
                            "& .MuiOutlinedInput-root": {
                              borderRadius: 2,
                              transition: "all 0.2s ease-in-out",
                              "&:hover": {
                                boxShadow: `0 0 0 2px ${alpha(
                                  theme.palette.secondary.main,
                                  0.1
                                )}`,
                              },
                              "&.Mui-focused": {
                                boxShadow: `0 0 0 2px ${alpha(
                                  theme.palette.secondary.main,
                                  0.2
                                )}`,
                              },
                            },
                            "& .MuiInputLabel-root": {
                              fontSize: "0.9rem",
                            },
                          }}
                          label={field.label}
                          id={field.name}
                          name={field.name}
                          type={
                            field.type === "password"
                              ? showPassword
                                ? "text"
                                : "password"
                              : field.type
                          }
                          multiline={field.multiline}
                          rows={field.rows}
                          value={formik.values[field.name]}
                          onChange={formik.handleChange}
                          error={
                            formik.touched[field.name] &&
                            Boolean(formik.errors[field.name])
                          }
                          helperText={
                            formik.touched[field.name] &&
                              formik.errors[field.name]
                              ? (formik.errors[field.name] as string)
                              : " "
                          }
                          InputProps={{
                            startAdornment: field.icon && (
                              <InputAdornment
                                position="start"
                                sx={{ color: theme.palette.primary.dark }}
                              >
                                {field.icon}
                              </InputAdornment>
                            ),
                          }}
                        />
                      ))}
                    </Box>

                    {section.fields.some((f) => f.type === "password") && (
                      <FormControlLabel
                        control={
                          <Checkbox
                            size="small"
                            checked={showPassword}
                            onChange={() => setShowPassword(!showPassword)}
                            color="secondary"
                            sx={{
                              color: theme.palette.primary.dark,
                              "&.Mui-checked": {
                                color: theme.palette.primary.dark,
                              },
                            }}
                          />
                        }
                        label={
                          <Typography variant="body2" sx={{ fontWeight: 500 }}>
                            Mostrar contraseñas
                          </Typography>
                        }
                        sx={{ mt: 2, ml: 1 }}
                      />
                    )}
                  </Box>
                ))}

                <Box
                  sx={{
                    textAlign: "center",
                    mt: 4,
                    pt: 3,
                    borderTop: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                  }}
                >
                  <Button
                    type="submit"
                    disabled={
                      submitButtonProps?.disabled ||
                      submitButtonProps?.loading ||
                      !formik.isValid
                    }
                  >
                    {submitButtonProps?.loading ? (
                      <>
                        <CircularProgress
                          size={20}
                          color="inherit"
                          sx={{ mr: 1.5 }}
                        />
                        Enviando...
                      </>
                    ) : (
                      "Guardar Administrador"
                    )}
                  </Button>
                </Box>
              </form>
            </CardContent>
          </Card>
        </Box>
      </Stack>
    </Container>
  );
}
