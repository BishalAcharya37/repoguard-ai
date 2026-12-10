import { CodeBlock } from '@/components/ui/code-block';
import { env } from '@/lib/env';

const buildWorkflow = (apiUrl: string): string => `name: RepoGuard
on: pull_request
jobs:
  audit:
    runs-on: ubuntu-latest
    steps:
      - name: Audit pull request
        env:
          GH_TOKEN: \${{ secrets.GITHUB_TOKEN }}
          REPOGUARD_KEY: \${{ secrets.REPOGUARD_API_KEY }}
          REPO: \${{ github.repository }}
          PR: \${{ github.event.pull_request.number }}
        run: |
          curl -s -H "Authorization: Bearer $GH_TOKEN" -H "Accept: application/vnd.github.v3.diff" "https://api.github.com/repos/$REPO/pulls/$PR" -o pr.diff
          jq -n --rawfile diff pr.diff --arg repo "$REPO" --argjson pr "$PR" '{diff: $diff, repoName: $repo, prNumber: $pr}' > body.json
          STATUS=$(curl -s -o result.json -w "%{http_code}" -X POST "${apiUrl}/v1/ci/audit" -H "Authorization: Bearer $REPOGUARD_KEY" -H "Content-Type: application/json" -d @body.json)
          cat result.json
          if [ "$STATUS" = "422" ]; then echo "RepoGuard found a CRITICAL issue"; exit 1; fi
          if [ "$STATUS" != "200" ]; then echo "RepoGuard error $STATUS"; exit 1; fi
`;

export function WorkflowSnippet() {
  return <CodeBlock code={buildWorkflow(env.apiUrl)} />;
}
