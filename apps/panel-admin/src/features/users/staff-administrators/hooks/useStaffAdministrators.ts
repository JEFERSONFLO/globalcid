import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";
import type {
  ChangeStaffAdministratorRolePayload,
  CreateStaffAdministratorPayload,
  ReactivateStaffAdministratorPayload,
  ReplaceStaffRolePermissionsPayload,
  StaffAdministratorFilters,
  UpdateStaffAdministratorPayload,
} from "../contracts/staff-administrators.contract";
import {
  changeRole,
  create,
  detail,
  getRolePermissions,
  list,
  reactivate,
  remove,
  replaceRolePermissions,
  roles,
  suspend,
  update,
} from "../services/staff-administrators.service";

export const staffAdministratorQueryKeys = {
  list: (filters: StaffAdministratorFilters) =>
    ["staff-administrators", filters] as const,
  detail: (id: string | undefined) =>
    ["staff-administrator", id] as const,
  roles: ["staff-administrator-roles"] as const,
  rolePermissions: (roleId: string | undefined) =>
    ["staff-role-permissions", roleId] as const,
};

async function invalidateStaffAdministratorMutation(
  queryClient: QueryClient,
  id: string,
) {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: ["staff-administrators"] }),
    queryClient.invalidateQueries({
      queryKey: ["staff-administrator", id],
    }),
    queryClient.invalidateQueries({
      queryKey: staffAdministratorQueryKeys.roles,
    }),
  ]);
}

export function useStaffAdministrators(filters: StaffAdministratorFilters) {
  return useQuery({
    queryKey: staffAdministratorQueryKeys.list(filters),
    queryFn: () => list(filters),
  });
}

export function useStaffAdministrator(id?: string) {
  return useQuery({
    queryKey: staffAdministratorQueryKeys.detail(id),
    queryFn: () => detail(id!),
    enabled: Boolean(id),
  });
}

export function useStaffAdministratorRoles() {
  return useQuery({
    queryKey: staffAdministratorQueryKeys.roles,
    queryFn: roles,
  });
}

export function useStaffRolePermissions(roleId?: string) {
  return useQuery({
    queryKey: staffAdministratorQueryKeys.rolePermissions(roleId),
    queryFn: () => getRolePermissions(roleId!),
    enabled: Boolean(roleId),
  });
}

export function useCreateStaffAdministrator() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: create,
    onSuccess: ({ id }) =>
      invalidateStaffAdministratorMutation(queryClient, id),
  });
}

export function useUpdateStaffAdministrator() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateStaffAdministratorPayload;
    }) => update(id, payload),
    onSuccess: ({ id }) =>
      invalidateStaffAdministratorMutation(queryClient, id),
  });
}

export function useChangeStaffAdministratorRole() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: ChangeStaffAdministratorRolePayload;
    }) => changeRole(id, payload),
    onSuccess: ({ id }) =>
      invalidateStaffAdministratorMutation(queryClient, id),
  });
}

export function useSuspendStaffAdministrator() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: suspend,
    onSuccess: ({ id }) =>
      invalidateStaffAdministratorMutation(queryClient, id),
  });
}

export function useRemoveStaffAdministrator() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: remove,
    onSuccess: ({ id }) =>
      invalidateStaffAdministratorMutation(queryClient, id),
  });
}

export function useReactivateStaffAdministrator() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: ReactivateStaffAdministratorPayload;
    }) => reactivate(id, payload),
    onSuccess: ({ id }) =>
      invalidateStaffAdministratorMutation(queryClient, id),
  });
}

export function useReplaceStaffRolePermissions() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      roleId,
      payload,
    }: {
      roleId: string;
      payload: ReplaceStaffRolePermissionsPayload;
    }) => replaceRolePermissions(roleId, payload),
    onSuccess: async (_response, { roleId }) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: staffAdministratorQueryKeys.rolePermissions(roleId),
        }),
        queryClient.invalidateQueries({
          queryKey: ["staff-administrators"],
        }),
        queryClient.invalidateQueries({ queryKey: ["access"] }),
      ]);
    },
  });
}

export type { CreateStaffAdministratorPayload };
