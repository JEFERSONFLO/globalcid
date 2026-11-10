import { Module } from "@nestjs/common";
import { _AppModule } from "./app/app.module";
import { DriverTransportModule } from "./app/driver-transport.module";
import { AdminModule } from "./admin/admin.module";
import { PanelBusModule } from "./panelbus/panel-bus.module";
import { SunatModule } from "./sunat/sunat.module";

@Module({
    imports: [_AppModule, DriverTransportModule, AdminModule, PanelBusModule,SunatModule,],
})
export class SystemModule { }
