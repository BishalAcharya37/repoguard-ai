export function formatRepoName(owner: string, repo: string): string {
  return `${owner.trim()}/${repo.trim()}`;
}

export function isPositiveInteger(value: number): boolean {
  return Number.isInteger(value) && value > 0;
}
