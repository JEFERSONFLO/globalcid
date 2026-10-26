import { TextField, type TextFieldProps } from "@mui/material";

const StyledInput = (props: TextFieldProps) => {
    return (
        <TextField
            {...props}
            size="small"
            variant="outlined"
            fullWidth
            sx={(theme) => ({
                "& .MuiOutlinedInput-root": {
                    borderRadius: 2.5,
                    backgroundColor: theme.palette.mode === "dark"
                        ? theme.palette.background.paper
                        : "#fafafa",

                    transition: "all 0.15s ease-in-out",

                    "& fieldset": {
                        borderColor:
                            theme.palette.mode === "dark"
                                ? theme.palette.divider
                                : "#d0d0d0",
                    },

                    "&:hover fieldset": {
                        borderColor:
                            theme.palette.mode === "dark"
                                ? theme.palette.text.secondary
                                : "#b5b5b5",
                    },

                    "&.Mui-focused fieldset": {
                        borderColor: theme.palette.primary.main,
                        borderWidth: 2,
                    },
                },

                "& .MuiInputLabel-root": {
                    color: theme.palette.text.secondary,
                    fontSize: "0.9rem",
                },

                "& .MuiInputBase-input": {
                    color: theme.palette.text.primary,
                },
            })}
        />
    );
};

export default StyledInput;
