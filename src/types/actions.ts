// Shared return shape for server actions: { success, data, error }
export interface ActionState<T = undefined> {
  success?: boolean;
  data?: T;
  error?: string;
}
