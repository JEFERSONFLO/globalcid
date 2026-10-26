import {
    Building,
    Globe,
    Shield
} from "lucide-react";
import type { RoleResponse } from "../../interface/role.comapnies.interface";

interface StatisticsProps {
    theme: any
    companiesWithRoles: number
    roles: RoleResponse[]
    systemRolesCount: number
}
const Statistics = ({
    systemRolesCount, roles, theme, companiesWithRoles }: StatisticsProps) => {
    return (

        <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
            gap: "16px",
            marginBottom: "32px"
        }}>
            <div style={{
                background: theme.palette.background.paper,
                borderRadius: "12px",
                padding: "20px",
                boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                border: `1px solid ${theme.palette.divider}`
            }}>
                <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                    <div style={{
                        width: "48px",
                        height: "48px",
                        borderRadius: "12px",
                        background: theme.palette.primary.light + "20",
                        color: theme.palette.primary.main,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center"
                    }}>
                        <Building size={24} />
                    </div>
                    <div>
                        <div style={{ fontSize: "28px", fontWeight: "bold", color: theme.palette.text.primary }}>
                            {companiesWithRoles}
                        </div>
                        <div style={{ fontSize: "14px", color: theme.palette.text.secondary }}>
                            Compañías Activas
                        </div>
                    </div>
                </div>
            </div>

            <div style={{
                background: theme.palette.background.paper,
                borderRadius: "12px",
                padding: "20px",
                boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                border: `1px solid ${theme.palette.divider}`
            }}>
                <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                    <div style={{
                        width: "48px",
                        height: "48px",
                        borderRadius: "12px",
                        background: theme.palette.info.light + "20",
                        color: theme.palette.info.main,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center"
                    }}>
                        <Shield size={24} />
                    </div>
                    <div>
                        <div style={{ fontSize: "28px", fontWeight: "bold", color: theme.palette.text.primary }}>
                            {roles.length}
                        </div>
                        <div style={{ fontSize: "14px", color: theme.palette.text.secondary }}>
                            Roles Configurados
                        </div>
                    </div>
                </div>
            </div>



            <div style={{
                background: theme.palette.background.paper,
                borderRadius: "12px",
                padding: "20px",
                boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                border: `1px solid ${theme.palette.divider}`
            }}>
                <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                    <div style={{
                        width: "48px",
                        height: "48px",
                        borderRadius: "12px",
                        background: theme.palette.warning.light + "20",
                        color: theme.palette.warning.main,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center"
                    }}>
                        <Globe size={24} />
                    </div>
                    <div>
                        <div style={{ fontSize: "28px", fontWeight: "bold", color: theme.palette.text.primary }}>
                            {systemRolesCount}
                        </div>
                        <div style={{ fontSize: "14px", color: theme.palette.text.secondary }}>
                            Roles del Sistema
                        </div>
                    </div>
                </div>
            </div>
        </div>





    )
}
export default Statistics