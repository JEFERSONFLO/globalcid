import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  clearPrivateSessionCache,
  privateSessionQueryKeys,
} from "../../../../services/queryClient";
import type {
  ConfirmMasterTransferPayload,
  CreateStaffRolePayload,
  RequestMasterTransferPayload,
  StaffRoleFilters,
  UpdateStaffRolePayload,
} from "../contracts/staff-roles.contract";
import {
  activateStaffRole,
  confirmMasterTransfer,
  createStaffRole,
  deactivateStaffRole,
  getMasterTransferCandidates,
  getStaffPermissionCatalog,
  getStaffRole,
  listStaffRoles,
  replaceStaffRolePermissions,
  requestMasterTransfer,
  updateStaffRole,
} from "../services/staff-roles.service";

export const staffRoleKeys = {
  all: ["staff-roles"] as const,
  lists: () => [...staffRoleKeys.all, "list"] as const,
  list: (filters: StaffRoleFilters) =>
    [...staffRoleKeys.lists(), filters] as const,
  detail: (id?: string) =>
    [...staffRoleKeys.all, "detail", id] as const,
  catalog: () =>
    [...staffRoleKeys.all, "permission-catalog"] as const,
  candidates: () =>
    [...staffRoleKeys.all, "master-candidates"] as const,
};

export function useStaffRoles(filters: StaffRoleFilters) {
  return useQuery({
    queryKey: staffRoleKeys.list(filters),
    queryFn: () => listStaffRoles(filters),
  });
}

export function useStaffRole(id?: string) {
  return useQuery({
    queryKey: staffRoleKeys.detail(id),
    queryFn: () => getStaffRole(id!),
    enabled: Boolean(id),
  });
}

export function useStaffPermissionCatalog(enabled = true) {
  return useQuery({
    queryKey: staffRoleKeys.catalog(),
    queryFn: getStaffPermissionCatalog,
    enabled,
  });
}

export function useMasterTransferCandidates(enabled: boolean) {
  return useQuery({
    queryKey: staffRoleKeys.candidates(),
    queryFn: getMasterTransferCandidates,
    enabled,
  });
}

function useInvalidateStaffRoles() {
  const queryClient = useQueryClient();
  return async (id?: string) => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: staffRoleKeys.lists() }),
      ...(id
        ? [
            queryClient.invalidateQueries({
              queryKey: staffRoleKeys.detail(id),
            }),
          ]
        : []),
      queryClient.invalidateQueries({
        queryKey: ["staff-administrator-roles"],
      }),
    ]);
  };
}

export function useCreateStaffRole() {
  const invalidate = useInvalidateStaffRoles();
  return useMutation({
    mutationFn: (payload: CreateStaffRolePayload) =>
      createStaffRole(payload),
    onSuccess: ({ id }) => invalidate(id),
  });
}

export function useUpdateStaffRole() {
  const invalidate = useInvalidateStaffRoles();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateStaffRolePayload;
    }) => updateStaffRole(id, payload),
    onSuccess: ({ id }) => invalidate(id),
  });
}

export function useToggleStaffRole() {
  const invalidate = useInvalidateStaffRoles();
  return useMutation({
    mutationFn: ({ id, activate }: { id: string; activate: boolean }) =>
      activate ? activateStaffRole(id) : deactivateStaffRole(id),
    onSuccess: ({ id }) => invalidate(id),
  });
}

export function useReplaceStaffRolePermissions() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      permissionIds,
    }: {
      id: string;
      permissionIds: string[];
    }) => replaceStaffRolePermissions(id, permissionIds),
    onSuccess: async ({ role }) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: staffRoleKeys.lists() }),
        queryClient.invalidateQueries({
          queryKey: staffRoleKeys.detail(role.id),
        }),
        queryClient.invalidateQueries({
          queryKey: ["staff-administrators"],
        }),
        queryClient.invalidateQueries({
          queryKey: privateSessionQueryKeys.access,
        }),
      ]);
    },
  });
}

export function useRequestMasterTransfer() {
  return useMutation({
    mutationFn: (payload: RequestMasterTransferPayload) =>
      requestMasterTransfer(payload),
  });
}

export function useConfirmMasterTransfer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: ConfirmMasterTransferPayload) =>
      confirmMasterTransfer(payload),
    onSuccess: () => {
      clearPrivateSessionCache(queryClient);
      queryClient.removeQueries({ queryKey: staffRoleKeys.all });
    },
  });
}
