interface ProgressViewProps {
    theme: any;
    step: number;
    setStep: (param: number) => void;
}
const ProgressView = ({ theme, step, setStep }: ProgressViewProps) => {
    return (
        <div className="relative">
            <div
                className="absolute top-1/2 left-0 right-0 h-0.5 transform -translate-y-1/2"
                style={{ backgroundColor: theme.palette.divider }}
            ></div>
            <div className="relative flex justify-between">
                {[1, 2, 3, 4, 5,6].map((num) => (
                    <div key={num} className="flex flex-col items-center relative z-10">
                        <button
                            onClick={() => step >= num && setStep(num)}
                            className={`w-12 h-12 rounded-full flex items-center justify-center text-lg font-bold transition-all  cursor-not-allowed!
                ${step >= num ? "text-white cursor-pointer!" : ""}`}
                            style={{
                                backgroundColor:
                                    step >= num
                                        ? theme.palette.primary.main
                                        : theme.palette.background.paper,
                                border: `2px solid ${step >= num
                                    ? theme.palette.primary.main
                                    : theme.palette.divider
                                    }`,
                            }}
                            disabled={step < num}
                        >
                            {num}
                        </button>
                        <span
                            className="text-xs mt-2"
                            style={{ color: theme.palette.text.secondary }}
                        >
                            {num === 1 && "Cliente"}
                            {num === 2 && "Ruta"}
                            {num === 3 && "Buses"}
                            {num === 4 && "Asientos"}
                            {num === 5 && "Encomiendas"}
                            {num === 6 && "Pago"}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
};
export default ProgressView;
