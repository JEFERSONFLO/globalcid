import {
  Grid,
  Paper,
  Typography
} from "@mui/material";
import type { VehicleFormData, VehicleLayout } from "../../types/Route.type";

interface Props {
  layoutData: VehicleLayout;
  vehicleData: VehicleFormData;
  handleChange: (
    field: "rows" | "columnsLeft" | "columnsRight" | "showRearSeats"
  ) => (event: any) => void;
}

export const LayoutConfigInputsInde: React.FC<Props> = ({
  vehicleData,
}) => {
  return (
    <Paper elevation={1} sx={{ p: 3, mb: 3 }}>
      <Typography variant="h6" sx={{ mb: 2 }}>
        Configuración de Asientos - Piso Actual
      </Typography>

      <Grid container spacing={3}>
        <Grid>
          <Typography variant="body1" sx={{ mt: 2, p: 1 }}>
            <strong>Total Pisos:</strong> {vehicleData.floors}
          </Typography>
        </Grid>
      </Grid>
    </Paper>
  );
};

{
  /* Filas */
}
{
  /*  <Grid>
          <TextField
            fullWidth
            type="number"
            label="Filas"
            value={layoutData.rows}
            onChange={handleChange("rows")}
            inputProps={{ min: 1 }}
            helperText="Número de filas de asientos"
          />
        </Grid>
 */
}
{
  /* Columnas izquierda */
}
{
  /* <Grid>
          <TextField
            fullWidth
            type="number"
            label="Columnas Izquierda"
            value={layoutData.columns.left}
            onChange={handleChange("columnsLeft")}
            inputProps={{ min: 1, max: 5 }}
            helperText="Asientos en columna izquierda"
          />
        </Grid> */
}

{
  /* Columnas derecha */
}
{
  /* <Grid>
          <TextField
            fullWidth
            type="number"
            label="Columnas Derecha"
            value={layoutData.columns.right}
            onChange={handleChange("columnsRight")}
            inputProps={{ min: 1, max: 5 }}
            helperText="Asientos en columna derecha"
          />
        </Grid> */
}

{
  /* Pisos (solo lectura) */
}
{
  /* Asientos traseros */
}
{
  /* <Grid>
          <FormControlLabel
            control={
              <Checkbox
                checked={layoutData.showRearSeats}
                onChange={handleChange("showRearSeats")}
                color="primary"
              />
            }
            label="Incluir asientos traseros"
          />
          <Typography
            variant="caption"
            display="block"
            sx={{ mt: 1, color: "text.secondary" }}
          >
            Cuando está activado, se mostrarán hasta 2 asientos adicionales en
            la parte trasera del vehículo.
          </Typography>
        </Grid> */
}
