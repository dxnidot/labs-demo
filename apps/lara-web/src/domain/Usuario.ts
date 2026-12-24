export interface Usuario {
  id: string;
  username: string;
  nombre?: string;
  correo?: string;
  roles: string[];
  kcMenuRoles: string[];
}
