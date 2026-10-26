// types/driver.ts

export type DriverStatus = 'Pending' | 'Approved' | 'Rejected';
export type DriverFlag = 'true' | 'false' | null;

export interface DriverData {
    isDriver: DriverFlag;
    status: DriverStatus | null;
    loading: boolean;
}
