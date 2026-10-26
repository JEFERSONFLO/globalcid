import {
  Alert,
  alpha,
  Box,
  Card,
  CardContent,
  Checkbox,
  CircularProgress,
  Container,
  FormControl,
  FormControlLabel,
  InputAdornment,
  InputLabel,
  MenuItem,
  Select,
  Snackbar,
  Stack,
  TextField,
  Typography,
  useTheme,
} from "@mui/material";
import { useFormik } from "formik";
import { Building2, CheckCircle, CreditCard } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  usePricing,
  useSubscription,
} from "../../../../components/bus-rental/hook/usePricing";
import { formSections } from "../components/formSections";
import Info from "../components/Info/info";
import { useValidateRuc } from "../hook/useRuc";
import type { CompanyFormValues, RucValidationState } from "../interfaces/interface";
import { validationSchema } from "../Yup/validationSchema";


const CompanyAddPage = () => {
  const theme = useTheme();
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success" as "success" | "error",
  });
  const { mutate: createSubscription, isPending } =
    useSubscription(setSnackbar);
  const { data: plans = [], isLoading: loadingPlans } = usePricing();

  // ✅ Estado mejorado para la validación del RUC
  const [rucValidation, setRucValidation] = useState<RucValidationState>({
    isValid: false,
    isChecking: false,
    error: "",
  });

  const rucTimeoutRef = useRef<number | null>(null);

  const initialValues: CompanyFormValues = {
    company_email: "",
    user_email: "",
    payer_email: "",
    subscriptionId: "",
    company_name: "",
    ruc_nit: "",
    phone: "",
    address: "",
    contact_person: "",
    user_name: "",
    user_phone: "",
    use_same_email: false,
    type: null,
  };

  const formik = useFormik({
    initialValues,
    validationSchema,
    onSubmit: (values) => {
      createSubscription(values);
    },
  });
  const { mutateAsync: validateRucApi } = useValidateRuc();

  // Validar RUC
  const validateRuc = async (ruc: string) => {
    if (ruc.length !== 11 || !/^\d+$/.test(ruc)) {
      setRucValidation({
        isValid: false,
        isChecking: false,
        error: "El RUC debe tener 11 dígitos",
      });
      return;
    }

    setRucValidation((prev) => ({ ...prev, isChecking: true, error: "" }));

    try {
      const response = await validateRucApi({ ruc });

      if (!response.success || !response.data) {
        setRucValidation({
          isValid: false,
          isChecking: false,
          error: "El RUC no existe o no está activo en SUNAT.",
        });
        return;
      }

      const data = response.data;

      if (data.nombre) {
        formik.setFieldValue("company_name", data.nombre);
      }

      const partesDireccion = [
        data.direccion,
        data.distrito,
        data.provincia,
        data.departamento,
      ].filter(Boolean);

      if (partesDireccion.length > 0) {
        formik.setFieldValue("address", partesDireccion.join(", "));
      }

      // ✅ Marcar como válido
      setRucValidation({
        isValid: true,
        isChecking: false,
        error: "",
      });
    } catch (error) {
      console.error("Error validando RUC:", error);
      setRucValidation({
        isValid: false,
        isChecking: false,
        error:
          "Error al validar el RUC. Verifique el número o intente nuevamente.",
      });
    }
  };

  // Debounce de RUC
  const handleRucChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, "");
    formik.handleChange(e);

    if (rucTimeoutRef.current) {
      clearTimeout(rucTimeoutRef.current);
    }

    // ✅ Resetear estado de validación cuando cambia el RUC
    setRucValidation({
      isValid: false,
      isChecking: false,
      error: "",
    });

    if (value.length === 11) {
      setRucValidation((prev) => ({ ...prev, isChecking: true }));
      rucTimeoutRef.current = window.setTimeout(() => {
        validateRuc(value);
      }, 1000);
    } else if (value.length > 0 && value.length !== 11) {
      setRucValidation({
        isValid: false,
        isChecking: false,
        error: "El RUC debe tener 11 dígitos",
      });
    }
  };

  useEffect(() => {
    if (formik.values.use_same_email) {
      formik.setFieldValue("user_email", formik.values.company_email);
    }
  }, [formik.values.use_same_email, formik.values.company_email]);

  useEffect(() => {
    return () => {
      if (rucTimeoutRef.current) {
        clearTimeout(rucTimeoutRef.current);
      }
    };
  }, []);

  const selectedPlan = plans.find(
    (p: any) => p.id === formik.values.subscriptionId
  );

  const autofillFix = {
    "& input:-webkit-autofill": {
      WebkitBoxShadow: "0 0 0 1000px transparent inset !important",
      WebkitTextFillColor: theme.palette.text.primary,
      transition: "background-color 9999s ease-in-out 0s",
    },
  };

  return (
    <>
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Stack spacing={3}>
          <Box>
            <Typography variant="h4" fontWeight="700" gutterBottom>
              Registro de Empresa
            </Typography>
            <Typography variant="subtitle2" color="text.secondary">
              Complete el formulario para registrar una nueva empresa en el
              sistema
            </Typography>
          </Box>

          <Box
            sx={{
              display: "flex",
              gap: 4,
              flexDirection: { xs: "column", md: "row-reverse" },
            }}
          >
            <Info />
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
                  Registro de Empresa
                </Typography>

                <form onSubmit={formik.handleSubmit}>
                  {/* Secciones del formulario */}
                  {formSections.map((section, sIdx) => (
                    <Box
                      key={sIdx}
                      sx={{
                        mb: 4,
                        pb: 3,
                        borderBottom:
                          sIdx < formSections.length - 1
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
                        {section.icon}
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
                              flex: "1 1 45%",
                              minWidth: 240,
                              ...autofillFix,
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
                            type={field.type}
                            value={
                              formik.values[
                              field.name as keyof CompanyFormValues
                              ]
                            }
                            onChange={
                              field.name === "ruc_nit"
                                ? handleRucChange
                                : formik.handleChange
                            }
                            onBlur={formik.handleBlur}
                            error={
                              (formik.touched[
                                field.name as keyof CompanyFormValues
                              ] &&
                                Boolean(
                                  formik.errors[
                                  field.name as keyof CompanyFormValues
                                  ]
                                )) ||
                              (field.name === "ruc_nit" &&
                                Boolean(rucValidation.error))
                            }
                            helperText={
                              field.name === "ruc_nit" && rucValidation.error
                                ? rucValidation.error
                                : formik.touched[
                                field.name as keyof CompanyFormValues
                                ] &&
                                formik.errors[
                                field.name as keyof CompanyFormValues
                                ]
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
                              endAdornment: field.name === "ruc_nit" && (
                                <InputAdornment position="end">
                                  {rucValidation.isChecking ? (
                                    <CircularProgress size={20} />
                                  ) : rucValidation.isValid ? (
                                    // ✅ Check verde cuando es válido
                                    <CheckCircle
                                      size={20}
                                      color={theme.palette.success.main}
                                    />
                                  ) : null}
                                </InputAdornment>
                              ),
                            }}
                            inputProps={{
                              maxLength:
                                field.name === "ruc_nit" ? 11 : undefined,
                            }}
                          />
                        ))}
                      </Box>
                    </Box>
                  ))}
                  <Box sx={{ mb: 4, pb: 3 }}>
                    <FormControl
                      fullWidth
                      sx={{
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
                      }}
                    >
                      <InputLabel>Tipo de Registro</InputLabel>
                      <Select
                        name="type"
                        value={formik.values.type}
                        label="Tipo de Registro"
                        onChange={formik.handleChange}
                        error={
                          formik.touched.type && Boolean(formik.errors.type)
                        }
                        startAdornment={
                          <InputAdornment position="start">
                            <Building2 size={18} />
                          </InputAdornment>
                        }
                      >
                        <MenuItem key="EMPRESA" value="EMPRESA">
                          Empresa
                        </MenuItem>
                        <MenuItem key="INDEPENDIENTE" value="INDEPENDIENTE">
                          Inpedendiente
                        </MenuItem>
                      </Select>
                      {formik.touched.type && formik.errors.type && (
                        <Typography
                          variant="caption"
                          color="error"
                          sx={{ ml: 2, mt: 0.5 }}
                        >
                          {formik.errors.type as string}
                        </Typography>
                      )}
                    </FormControl>
                  </Box>

                  {/* Campo de selección de plan */}
                  {/* Campo de selección de plan */}
                  <Box sx={{ mb: 4, pb: 3 }}>
                    <FormControl
                      fullWidth
                      sx={{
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
                      }}
                    >
                      <InputLabel>Plan de Suscripción</InputLabel>

                      <Select
                        name="subscriptionId"
                        value={formik.values.subscriptionId}
                        label="Plan de Suscripción"
                        onChange={formik.handleChange}
                        disabled={!formik.values.type} // ❗ Solo habilitado si eligió tipo
                        startAdornment={
                          <InputAdornment position="start">
                            <CreditCard size={18} />
                          </InputAdornment>
                        }
                      >
                        {/* ⏳ Cargando planes */}
                        {loadingPlans && (
                          <MenuItem disabled>Cargando planes...</MenuItem>
                        )}

                        {/* ⚠️ Si no ha elegido un tipo */}
                        {!loadingPlans && !formik.values.type && (
                          <MenuItem disabled>
                            Seleccione primero un tipo de registro
                          </MenuItem>
                        )}

                        {/* 🎯 Filtrar planes según el tipo seleccionado */}
                        {!loadingPlans &&
                          formik.values.type &&
                          plans
                            .filter(
                              (plan: any) => plan.type === formik.values.type
                            )
                            .map((plan: any) => (
                              <MenuItem key={plan.id} value={plan.id}>
                                {plan.name}
                              </MenuItem>
                            ))}
                      </Select>

                      {formik.touched.subscriptionId &&
                        formik.errors.subscriptionId && (
                          <Typography
                            variant="caption"
                            color="error"
                            sx={{ ml: 2, mt: 0.5 }}
                          >
                            {formik.errors.subscriptionId as string}
                          </Typography>
                        )}
                    </FormControl>
                  </Box>

                  {/* Checkbox y información adicional */}
                  <Box sx={{ mt: 3 }}>
                    <FormControlLabel
                      control={
                        <Checkbox
                          name="use_same_email"
                          checked={formik.values.use_same_email}
                          onChange={formik.handleChange}
                          color="primary"
                        />
                      }
                      label="Usar el mismo correo para empresa y administrador"
                    />

                    {/* Mostrar costo del plan seleccionado */}
                    {selectedPlan && (
                      <Box
                        sx={{
                          mt: 3,
                          p: 3,
                          borderRadius: 3,
                          backgroundColor: alpha(
                            theme.palette.success.main,
                            0.07
                          ),
                          border: `1px solid ${alpha(
                            theme.palette.success.main,
                            0.2
                          )}`,
                          display: "flex",
                          flexDirection: "column",
                          gap: 2,
                          boxShadow: 1,
                        }}
                      >
                        {/* Precio */}
                        <Box
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 1.5,
                          }}
                        >
                          <CheckCircle
                            size={22}
                            color={theme.palette.success.main}
                          />
                          <Typography
                            variant="h6"
                            sx={{ fontWeight: 700, color: "success.main" }}
                          >
                            Costo del Plan:{" "}
                            <strong>S/. {selectedPlan.cost}</strong>
                          </Typography>
                        </Box>

                        {/* Descripción */}
                        <Typography
                          variant="body1"
                          sx={{
                            mt: 1,
                            color: theme.palette.text.primary,
                            fontSize: "0.95rem",
                            lineHeight: 1.5,
                          }}
                        >
                          {selectedPlan.description}
                        </Typography>
                      </Box>
                    )}
                  </Box>

                  {/* Botón de envío */}
                  <Box
                    sx={{
                      textAlign: "center",
                      mt: 4,
                      pt: 3,
                      borderTop: `1px solid ${alpha(
                        theme.palette.divider,
                        0.1
                      )}`,
                    }}
                  >
                    <button
                      type="submit"
                      disabled={
                        isPending || !formik.isValid || rucValidation.isChecking
                      }
                      style={{
                        background: theme.palette.primary.main,
                        color: "white",
                        border: "none",
                        padding: "12px 32px",
                        borderRadius: "8px",
                        fontSize: "16px",
                        fontWeight: 600,
                        cursor:
                          isPending ||
                            !formik.isValid ||
                            rucValidation.isChecking
                            ? "not-allowed"
                            : "pointer",
                        opacity:
                          isPending ||
                            !formik.isValid ||
                            rucValidation.isChecking
                            ? 0.6
                            : 1,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        margin: "0 auto",
                        minWidth: "200px",
                      }}
                    >
                      {isPending ? (
                        <>
                          <CircularProgress
                            size={20}
                            color="inherit"
                            style={{ marginRight: "12px" }}
                          />
                          Registrando...
                        </>
                      ) : (
                        "Registrar Empresa"
                      )}
                    </button>
                  </Box>
                </form>
              </CardContent>
            </Card>
          </Box>
        </Stack>
      </Container>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert
          severity={snackbar.severity}
          onClose={() => setSnackbar({ ...snackbar, open: false })}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </>
  );
};

export default CompanyAddPage;
