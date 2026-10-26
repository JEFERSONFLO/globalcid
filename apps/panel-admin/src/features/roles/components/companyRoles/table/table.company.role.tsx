import {
    Chip,
    IconButton,
    Tooltip
} from "@mui/material";
import {
    Building,
    Globe,
    Key,
    Lock,
    Shield,
    Trash2
} from "lucide-react";

import type { RoleResponse } from "../../../interface/role.comapnies.interface";

interface TableCompanyRoleProps {
    theme: any
    getCompanyColor: (companyId: string) => void
    handleEditRole: (role: RoleResponse) => void
    setShowDeleteConfirm: (param: boolean) => void
    setSelectedRoleId: (roleId: string) => void
    filteredRoles: RoleResponse[]
    setSelectedRole: (param: RoleResponse) => void
}

const TableCompanyRole = (
    {
        theme,
        getCompanyColor,
        handleEditRole, setShowDeleteConfirm,
        filteredRoles, setSelectedRole
    }: TableCompanyRoleProps

) => {
    return (

        <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                    <tr
                        style={{
                            background:
                                theme.palette.mode === "dark"
                                    ? "rgba(255,255,255,0.05)"
                                    : "rgba(0,0,0,0.02)",
                            borderBottom: `2px solid ${theme.palette.divider}`,
                        }}
                    >
                        <th
                            style={{
                                padding: "16px",
                                textAlign: "left",
                                fontWeight: "600",
                                color: theme.palette.text.primary,
                            }}
                        >
                            Rol / Compañía
                        </th>
                        <th
                            style={{
                                padding: "16px",
                                textAlign: "left",
                                fontWeight: "600",
                                color: theme.palette.text.primary,
                            }}
                        >
                            Permisos
                        </th>
                        <th
                            style={{
                                padding: "16px",
                                textAlign: "left",
                                fontWeight: "600",
                                color: theme.palette.text.primary,
                            }}
                        >
                            Estado
                        </th>
                        <th
                            style={{
                                padding: "16px",
                                textAlign: "right",
                                fontWeight: "600",
                                color: theme.palette.text.primary,
                            }}
                        >
                            Acciones
                        </th>
                    </tr>
                </thead>
                <tbody>
                    {filteredRoles.map((role: RoleResponse) => {
                        const companyColor = getCompanyColor(role.company?.id!);
                        const isSystemRole = role.isSystem;




                        return (
                            <tr
                                key={role.id}
                                style={{
                                    cursor: isSystemRole ? "default" : "pointer",
                                    borderBottom: `1px solid ${theme.palette.divider}`,
                                    transition: "background-color 0.2s",
                                    ...(isSystemRole && {
                                        backgroundColor:
                                            theme.palette.mode === "dark"
                                                ? "rgba(255,255,255,0.02)"
                                                : "rgba(0,0,0,0.01)",
                                        opacity: 0.9,
                                    }),
                                }}
                                onClick={() => !isSystemRole && handleEditRole(role)}
                            >
                                <td style={{ padding: "16px", verticalAlign: "top" }}>
                                    <div
                                        style={{
                                            display: "flex",
                                            flexDirection: "column",
                                            gap: "8px",
                                        }}
                                    >
                                        <div
                                            style={{
                                                display: "flex",
                                                alignItems: "center",
                                                gap: "8px",
                                            }}
                                        >
                                            <div
                                                style={{
                                                    width: "32px",
                                                    height: "32px",
                                                    borderRadius: "8px",
                                                    background: companyColor + "20",
                                                    color: companyColor!,
                                                    display: "flex",
                                                    alignItems: "center",
                                                    justifyContent: "center",
                                                    flexShrink: 0,
                                                }}
                                            >
                                                <Building size={16} />
                                            </div>
                                            <div>
                                                <div
                                                    style={{
                                                        display: "flex",
                                                        alignItems: "center",
                                                        gap: "4px",
                                                    }}
                                                >
                                                    <span
                                                        style={{
                                                            fontWeight: "600",
                                                            color: theme.palette.text.primary,
                                                            fontSize: "14px",
                                                        }}
                                                    >
                                                        {role.name}
                                                    </span>
                                                    {isSystemRole && (
                                                        <Shield
                                                            size={14}
                                                            style={{
                                                                color: theme.palette.error.main,
                                                            }}
                                                        />
                                                    )}
                                                    {!isSystemRole && (
                                                        <Globe
                                                            size={14}
                                                            style={{
                                                                color: theme.palette.warning.main,
                                                            }}
                                                        />
                                                    )}
                                                </div>
                                                <div
                                                    style={{
                                                        fontSize: "13px",
                                                        color: theme.palette.text.secondary,
                                                        display: "flex",
                                                        alignItems: "center",
                                                        gap: "4px",
                                                        marginTop: "2px",
                                                    }}
                                                >
                                                    <Building size={12} />
                                                    {role.company?.name}
                                                </div>
                                            </div>
                                        </div>
                                        <div
                                            style={{
                                                fontSize: "13px",
                                                color: theme.palette.text.secondary,
                                                marginLeft: "40px",
                                            }}
                                        >

                                            {isSystemRole && (
                                                <div
                                                    style={{
                                                        display: "flex",
                                                        alignItems: "center",
                                                        gap: "4px",
                                                        marginTop: "4px",
                                                        color: theme.palette.error.main,
                                                        fontSize: "12px",
                                                    }}
                                                >
                                                    <Lock size={12} />
                                                    <span>Rol del sistema - No editable</span>
                                                </div>
                                            )}
                                            {!isSystemRole && (
                                                <div
                                                    style={{
                                                        display: "flex",
                                                        alignItems: "center",
                                                        gap: "4px",
                                                        marginTop: "4px",
                                                        color: theme.palette.warning.main,
                                                        fontSize: "12px",
                                                    }}
                                                >
                                                    <Globe size={12} />
                                                    <span>Rol global de compañía</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </td>
                                <td style={{ padding: "16px", verticalAlign: "top" }}>
                                    <div
                                        style={{ display: "flex", gap: "4px", flexWrap: "wrap" }}
                                    >
                                        {role.permissions.slice(0, 3).map(({ permission }) => {

                                            return (
                                                <>
                                                    <Chip
                                                        key={permission.id}
                                                        label={permission.key}
                                                        size="small"
                                                        style={{
                                                            backgroundColor:
                                                                theme.palette.info.main + "20",
                                                            color: theme.palette.info.main,
                                                            fontSize: "0.7rem",
                                                            border: "none",
                                                        }}
                                                    />

                                                </>
                                            );
                                        })}
                                    </div>
                                </td>
                                <td style={{ padding: "16px", verticalAlign: "top" }}>
                                    <div
                                        style={{
                                            display: "flex",
                                            flexDirection: "column",
                                            gap: "8px",
                                        }}
                                    >
                                        <div
                                            style={{
                                                display: "flex",
                                                alignItems: "center",
                                                gap: "8px",
                                            }}
                                        >
                                            <div
                                                style={{
                                                    width: "8px",
                                                    height: "8px",
                                                    borderRadius: "50%",
                                                    background: isSystemRole
                                                        ? theme.palette.error.main
                                                        : isSystemRole
                                                            ? theme.palette.warning.main
                                                            : theme.palette.info.main,
                                                }}
                                            />
                                            <span
                                                style={{
                                                    fontSize: "12px",
                                                    color: theme.palette.text.secondary,
                                                    fontWeight: "500",
                                                }}
                                            >
                                                {isSystemRole
                                                    ? "Sistema"
                                                    : isSystemRole
                                                        ? "Global"
                                                        : "Compañía"}
                                            </span>
                                        </div>
                                    </div>
                                </td>
                                <td
                                    style={{
                                        padding: "16px",
                                        textAlign: "right",
                                        verticalAlign: "top",
                                    }}
                                >
                                    <div
                                        style={{
                                            display: "flex",
                                            gap: "8px",
                                            justifyContent: "flex-end",
                                        }}
                                    >
                                        {!isSystemRole ? (
                                            <>
                                                <Tooltip title="Asignar permisos">
                                                    <IconButton
                                                        size="small"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleEditRole(role);
                                                        }}
                                                        style={{
                                                            color: theme.palette.info.main,
                                                            background: theme.palette.info.main + "10",
                                                        }}
                                                    >
                                                        <Key size={16} />
                                                    </IconButton>
                                                </Tooltip>
                                                <Tooltip title="Eliminar">
                                                    <IconButton
                                                        size="small"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            setSelectedRole(role)
                                                            setShowDeleteConfirm(true);
                                                        }}
                                                        style={{
                                                            color: theme.palette.error.main,
                                                            background: theme.palette.error.main + "10",
                                                        }}
                                                    >
                                                        <Trash2 size={16} />
                                                    </IconButton>
                                                </Tooltip>
                                            </>
                                        ) : (
                                            <Tooltip title="Rol del sistema - No editable">
                                                <div
                                                    style={{
                                                        display: "flex",
                                                        alignItems: "center",
                                                        gap: "4px",
                                                        padding: "4px 8px",
                                                        background: theme.palette.error.main + "10",
                                                        borderRadius: "6px",
                                                        border: `1px solid ${theme.palette.error.main}20`,
                                                    }}
                                                >
                                                    <Lock
                                                        size={14}
                                                        color={theme.palette.error.main}
                                                    />
                                                    <span
                                                        style={{
                                                            fontSize: "11px",
                                                            color: theme.palette.error.main,
                                                            fontWeight: "500",
                                                        }}
                                                    >
                                                        Bloqueado
                                                    </span>
                                                </div>
                                            </Tooltip>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    )

}
export default TableCompanyRole