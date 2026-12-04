import { GitCommitHorizontal } from "lucide-react";
import { Page } from "@/app/Page.tsx";
import { useScreenParams } from "@/app/navigation/screen.ts";
import { commitsRoute } from "@/app/router.ts";
import { useCommitHistory, type CommitSummary } from "@/data/commits";
import { refName } from "@/data/links";
import { useT } from "@/i18n/index.tsx";
import { Avatar } from "@/ui/Avatar.tsx";
import { EmptyState } from "@/ui/EmptyState.tsx";
import { ListRow } from "@/ui/ListRow.tsx";
import { RelativeTime } from "@/ui/RelativeTime.tsx";
import { InfiniteList } from "@/ui/VirtualList.tsx";
import styles from "./CommitsScreen.module.css";

const ROW_ESTIMATE_PX = 72;
const AVATAR_PX = 28;
const SHORT_OID_LENGTH = 7;

function CommitRow(props: { owner: string; repo: string; commit: CommitSummary; path: string }) {
  const { owner, repo, commit, path } = props;
  const author = commit.author?.login ?? commit.authorName;
  return (
    <ListRow
      leading={<Avatar src={commit.author?.avatarUrl ?? null} name={author} size={AVATAR_PX} />}
      title={commit.messageHeadline}
      subtitle={
        <span className={styles.meta}>
          <code>{commit.oid.slice(0, SHORT_OID_LENGTH)}</code>
          {author ? <span>{author}</span> : null}
          <RelativeTime date={commit.committedAt} />
        </span>
      }
      href={
        path === ""
          ? `/${owner}/${repo}/commit/${commit.oid}`
          : `/${owner}/${repo}/commit/${commit.oid}?path=${encodeURIComponent(path)}`
      }
    />
  );
}

export default function CommitsScreen() {
  const t = useT();
  const { owner, repo, ref: urlRef, _splat: path = "" } = useScreenParams(commitsRoute);
  const ref = refName(urlRef);
  const history = useCommitHistory(owner, repo, ref, path === "" ? null : path);
  const title = path === "" ? ref : (path.split("/").at(-1) ?? path);

  return (
    <Page title={t("repo.commits.title")}>
      <p className={styles.scope}>{`${title} · ${ref}`}</p>
      <div className={styles.list}>
        <InfiniteList
          query={history}
          label={t("repo.commits.label")}
          estimateSize={ROW_ESTIMATE_PX}
          getKey={(commit) => commit.oid}
          renderItem={(commit) => (
            <CommitRow owner={owner} repo={repo} commit={commit} path={path} />
          )}
          empty={
            <EmptyState
              icon={<GitCommitHorizontal />}
              title={t("repo.commits.emptyTitle")}
              message={t("repo.commits.emptyMessage")}
            />
          }
        />
      </div>
    </Page>
  );
}
