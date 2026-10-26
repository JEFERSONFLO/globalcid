import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  TextField,
} from "@mui/material";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { buildMasterTransferConfirmation } from "../contracts/staff-roles.contract";
import {
  getTransferStepVisibility,
  type TransferStep,
} from "../contracts/staff-role-form.contract";
import {
  useConfirmMasterTransfer,
  useMasterTransferCandidates,
  useRequestMasterTransfer,
} from "../hooks/useStaffRoles";

interface Props {
  open: boolean;
  onClose: () => void;
  onError: (message: string) => void;
}

export function MasterRoleTransferDialog({ open, onClose, onError }: Props) {
  const navigate = useNavigate();
  const candidatesQuery = useMasterTransferCandidates(open);
  const requestMutation = useRequestMasterTransfer();
  const confirmMutation = useConfirmMasterTransfer();
  const [step, setStep] = useState<TransferStep>("request");
  const [targetAccountId, setTargetAccountId] = useState("");
  const [previousMasterRoleId, setPreviousMasterRoleId] = useState("");
  const [password, setPassword] = useState("");
  const [challengeToken, setChallengeToken] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const visibility = getTransferStepVisibility(step);

  const clear = () => {
    setStep("request");
    setTargetAccountId("");
    setPreviousMasterRoleId("");
    setPassword("");
    setChallengeToken("");
    setVerificationCode("");
    requestMutation.reset();
    confirmMutation.reset();
  };

  useEffect(() => {
    if (!open) clear();
    // Mutation objects are intentionally excluded; reset is only tied to close.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const requestCode = async () => {
    try {
      const result = await requestMutation.mutateAsync({
        targetAccountId,
        previousMasterRoleId,
        password,
      });
      setChallengeToken(result.challengeToken);
      setPassword("");
      requestMutation.reset();
      setStep("otp");
    } catch {
      setPassword("");
      requestMutation.reset();
      onError("No se pudo iniciar la transferencia.");
    }
  };

  const confirm = async () => {
    try {
      await confirmMutation.mutateAsync(
        buildMasterTransferConfirmation({
          challengeToken,
          verificationCode,
        }),
      );
      clear();
      onClose();
      navigate("/login", { replace: true });
    } catch {
      setVerificationCode("");
      confirmMutation.reset();
      onError("El código es inválido, venció o la transferencia ya no es válida.");
    }
  };

  const pending = requestMutation.isPending || confirmMutation.isPending;
  const canRequest =
    Boolean(targetAccountId && previousMasterRoleId && password.length >= 8);
  const canConfirm = verificationCode.length === 6;

  return (
    <Dialog open={open} onClose={pending ? undefined : onClose} fullWidth maxWidth="sm">
      <DialogTitle>Transferir administración maestra</DialogTitle>
      <DialogContent dividers className="space-y-4">
        <Alert severity="warning">
          Esta operación cambiará al único Administrador y cerrará las sesiones de ambas cuentas.
        </Alert>
        {candidatesQuery.isError && (
          <Alert severity="error">No se pudieron cargar los candidatos.</Alert>
        )}
        {visibility.showTarget && (
          <TextField
            select
            fullWidth
            label="Nuevo Administrador"
            value={targetAccountId}
            onChange={(event) => setTargetAccountId(event.target.value)}
            disabled={pending || candidatesQuery.isFetching}
          >
            {(candidatesQuery.data?.accounts ?? []).map((account) => (
              <MenuItem key={account.id} value={account.id}>
                {account.firstName} {account.lastName} — {account.role.name}
              </MenuItem>
            ))}
          </TextField>
        )}
        {visibility.showFallbackRole && (
          <TextField
            select
            fullWidth
            label="Nuevo rol para tu cuenta"
            value={previousMasterRoleId}
            onChange={(event) => setPreviousMasterRoleId(event.target.value)}
            disabled={pending || candidatesQuery.isFetching}
          >
            {(candidatesQuery.data?.fallbackRoles ?? []).map((role) => (
              <MenuItem key={role.id} value={role.id}>{role.name}</MenuItem>
            ))}
          </TextField>
        )}
        {visibility.showPassword && (
          <TextField
            fullWidth
            type="password"
            autoComplete="current-password"
            label="Contraseña actual"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            disabled={pending}
          />
        )}
        {visibility.showOtp && (
          <>
            <p className="text-sm">
              Ingresa el código de seis dígitos enviado a tu correo.
            </p>
            <TextField
              autoFocus
              fullWidth
              label="Código de verificación"
              value={verificationCode}
              onChange={(event) =>
                setVerificationCode(
                  event.target.value.replace(/\D/g, "").slice(0, 6),
                )
              }
              inputProps={{ inputMode: "numeric", maxLength: 6 }}
              autoComplete="one-time-code"
              disabled={pending}
            />
          </>
        )}
      </DialogContent>
      <DialogActions>
        <Button
          onClick={() => {
            clear();
            onClose();
          }}
          disabled={pending}
        >
          Cancelar
        </Button>
        {step === "request" ? (
          <Button
            variant="contained"
            color="warning"
            onClick={() => void requestCode()}
            disabled={pending || !canRequest}
          >
            Enviar código
          </Button>
        ) : (
          <Button
            variant="contained"
            color="warning"
            onClick={() => void confirm()}
            disabled={pending || !canConfirm}
          >
            Confirmar transferencia
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
}
