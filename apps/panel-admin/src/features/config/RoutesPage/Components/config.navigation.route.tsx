import {
    LocationOn as LocationIcon,
    Map as MapIcon
} from "@mui/icons-material";
interface ConfigNavigationRouteProps {
    theme: any
    activeSection: 'config' | 'routes'
    setActiveSection: (param: 'config' | 'routes') => void
}

const ConfigNavigationRoute = ({
    theme, activeSection, setActiveSection
}: ConfigNavigationRouteProps) => {
    return (

        <div
            className="mb-6 p-4 rounded-lg shadow-sm"
            style={{
                backgroundColor: theme.palette.background.paper,
                border: `1px solid ${theme.palette.divider}`
            }}
        >
            <div className="flex gap-2">
                <button
                    className={`flex-1 py-3 px-4 rounded-lg font-medium transition-all flex items-center justify-center gap-2 cursor-pointer ${activeSection === 'config'
                        ? 'text-white shadow-md'
                        : 'border hover:bg-opacity-10'
                        }`}
                    style={{
                        backgroundColor: activeSection === 'config'
                            ? theme.palette.primary.main
                            : 'transparent',
                        borderColor: activeSection !== 'config'
                            ? theme.palette.divider
                            : 'transparent',
                        color: activeSection !== 'config'
                            ? theme.palette.text.primary
                            : 'white',
                    }}
                    onClick={() => setActiveSection('config')}
                >
                    <MapIcon fontSize="small" />
                    Configuración
                </button>
                <button
                    className={`flex-1 py-3 px-4 rounded-lg font-medium transition-all flex items-center justify-center gap-2 cursor-pointer ${activeSection === 'routes'
                        ? 'text-white shadow-md'
                        : 'border hover:bg-opacity-10'
                        }`}
                    style={{
                        backgroundColor: activeSection === 'routes'
                            ? theme.palette.primary.main
                            : 'transparent',
                        borderColor: activeSection !== 'routes'
                            ? theme.palette.divider
                            : 'transparent',
                        color: activeSection !== 'routes'
                            ? theme.palette.text.primary
                            : 'white',
                    }}
                    onClick={() => setActiveSection('routes')}
                >
                    <LocationIcon fontSize="small" />
                    Rutas Predefinidas
                </button>
            </div>
        </div>
    )
}
export default ConfigNavigationRoute