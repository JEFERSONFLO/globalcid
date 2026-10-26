export const DriverForReservationSelect = {
  id: true,
  status: true, // estado del conductor
  driverScore: {
    select: {
      currentScore: true,
    },
  },
  user: {
    select: {
      id: true,
      driverProfile: {
        select: {
          id: true,
          vehicles: {
            select: {
              id: true,
            },
          },
        },
      },
      account: {
        select: {
          id: true
        }
      }
    },
  },
};
