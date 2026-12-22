type GlobalWithFlagVersions = {
  projectFlagVersions?: Map<string, number>
}

const globalRef = globalThis as unknown as GlobalWithFlagVersions

const projectFlagVersions =
  globalRef.projectFlagVersions ?? new Map<string, number>()

globalRef.projectFlagVersions = projectFlagVersions

export function getProjectFlagVersion(projectId: string): number {
  return projectFlagVersions.get(projectId) ?? 0
}

export function invalidateProjectFlags(projectId: string): void {
  projectFlagVersions.set(projectId, getProjectFlagVersion(projectId) + 1)
}
