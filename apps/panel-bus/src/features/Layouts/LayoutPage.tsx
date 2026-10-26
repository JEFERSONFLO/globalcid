import { Tldraw } from 'tldraw'
import 'tldraw/tldraw.css'
export default function SeatLayoutEditor() {
    return (
        <div style={{ position: 'fixed', inset: 0 }}>
            <Tldraw />
        </div>
    )

}