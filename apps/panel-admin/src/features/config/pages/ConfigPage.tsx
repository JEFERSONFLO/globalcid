/* import CloseIcon from "@mui/icons-material/Close";
import {
  Box,
  Container,
  IconButton,
  Modal,
  Paper,
  Typography
} from "@mui/material";
import { useState } from "react";
import ConfigGroupList from "../components/ConfigGroupList";
import { configGroups } from "../components/configGroups";
import Header from "../components/Header";

const ConfigPage = () => {
  const [openModal, setOpenModal] = useState<string | null>(null);


  const handleOpen = (section: string) => setOpenModal(section);
  const handleClose = () => setOpenModal(null);
  const activeSection = openModal
    ? configGroups.flatMap((g) => g.items).find((s) => s.key === openModal)
    : null;

  const renderModalContent = () => {
    if (!activeSection) return null;

    if (activeSection.component) {
      const Component = activeSection.component;
      return <Component />;
    }

    return (
      <Box sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom>
          {activeSection.title}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          Aquí irá la configuración detallada de {activeSection.title}.
        </Typography>
      </Box>
    );
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 6 }}>
      <Header />
      <ConfigGroupList configGroups={configGroups} onOpen={handleOpen} />
      <Modal
        open={!!openModal}
        onClose={handleClose}
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          p: 2,
        }}
      >
        <Paper
          sx={{
            borderRadius: 3,
            maxHeight: "95vh",
            overflow: "auto",
            outline: "none",
            boxShadow: 24,
            position: "relative",
            width: "100%",
            maxWidth: "1200px",
          }}
        >
          <IconButton
            onClick={handleClose}
            sx={{
              position: "absolute",
              top: 16,
              right: 16,
              zIndex: 1000,
              bgcolor: "background.paper",
              "&:hover": {
                bgcolor: "action.hover",
              },
            }}
          >
            <CloseIcon />
          </IconButton>

          {renderModalContent()}
        </Paper>
      </Modal>
    </Container>
  );
};

export default ConfigPage;
 */