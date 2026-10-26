
interface SVGProps {
    width: number
    height: number
    fill: string
}
const MarcoSvgComponent = ({ width, height, fill }: SVGProps) => (
    <svg width={width || "69"} height={height || "96"} viewBox="0 0 69 96" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width={width || "69"} height={height || "96"} rx="10" fill={fill || "#D9D9D9"} />
    </svg>

)
export default MarcoSvgComponent
