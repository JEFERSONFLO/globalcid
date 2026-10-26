import {
  Avatar,
  Divider,
  IconButton,
  ListItemIcon,
  Menu,
  MenuItem,
  Typography,
} from "@mui/material";

import {
  Logout as LogoutIcon,
  Person as ProfileIcon,
  Settings as SettingsIcon,
} from "@mui/icons-material";
import React from "react";
import { logoutservice } from "../../services/logout.service";
import { useNavigate } from "react-router";
import type { UserResponse } from "../../features/Perfil/interface/perfil.interface";
/* import type { UserResponse } from "../../features/Perfil/service/user.me.service"; */

interface UserMenuProps {
  user: UserResponse;
}

export function UserMenu({ user }: UserMenuProps) {
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);
  const navigate = useNavigate();
  const [loggingOut, setLoggingOut] = React.useState(false);

  const handleOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClosemenu = () => {
    setAnchorEl(null);
  };

  const handleClose = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await logoutservice();
      navigate("/login", { replace: true });
    } catch {
      return;
    } finally {
      setLoggingOut(false);
    }
  };

  const viewuser = () => {
    console.log("user");
    navigate("/perfil");
  };

  const config = () => {
    console.log("configuracion");
    navigate("/settings");
  };

  const photo = user?.staffUser?.avatar;


  return (
    <>
      <IconButton onClick={handleOpen}>
        <Avatar
          {...(photo ? { src: photo } : {})}
          sx={{ width: 32, height: 32 }}
        />
      </IconButton>

      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClosemenu}
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "right",
        }}
        transformOrigin={{
          vertical: "top",
          horizontal: "right",
        }}
        disableAutoFocusItem
        PaperProps={{
          elevation: 3,
          sx: {
            overflow: "visible",
            mt: 1.5,
            border: "1px solid",
            borderColor: "divider",
            minWidth: 200,
            "& .MuiAvatar-root": {
              width: 32,
              height: 32,
              ml: -0.5,
              mr: 1,
            },
            "&:before": {
              content: '""',
              display: "block",
              position: "absolute",
              top: 0,
              right: 14,
              width: 10,
              height: 10,
              bgcolor: "background.paper",
              transform: "translateY(-50%) rotate(45deg)",
              zIndex: 0,
              borderTop: "1px solid",
              borderLeft: "1px solid",
              borderColor: "divider",
            },
          },
        }}
      >
        <MenuItem onClick={viewuser}>
          <ListItemIcon>
            <ProfileIcon fontSize="small" />
          </ListItemIcon>
          <Typography variant="body2">Perfil</Typography>
        </MenuItem>

        <MenuItem onClick={config}>
          <ListItemIcon>
            <SettingsIcon fontSize="small" />
          </ListItemIcon>
          <Typography variant="body2">Configuración</Typography>
        </MenuItem>

        <Divider />

        <MenuItem onClick={() => void handleClose()} disabled={loggingOut}>
          <ListItemIcon>
            <LogoutIcon fontSize="small" color="error" />
          </ListItemIcon>
          <Typography variant="body2" color="error">
            {loggingOut ? "Cerrando sesión…" : "Cerrar sesión"}
          </Typography>
        </MenuItem>
      </Menu>
    </>
  );
}
