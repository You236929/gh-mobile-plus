import common from "./messages/zh-Hant/common.json";
import app from "./messages/zh-Hant/app.json";
import onboarding from "./messages/zh-Hant/onboarding.json";
import settings from "./messages/zh-Hant/settings.json";
import home from "./messages/zh-Hant/home.json";
import work from "./messages/zh-Hant/work.json";
import inbox from "./messages/zh-Hant/inbox.json";
import search from "./messages/zh-Hant/search.json";
import account from "./messages/zh-Hant/account.json";
import repo from "./messages/zh-Hant/repo.json";
import code from "./messages/zh-Hant/code.json";
import issue from "./messages/zh-Hant/issue.json";
import pull from "./messages/zh-Hant/pull.json";
import review from "./messages/zh-Hant/review.json";
import actions from "./messages/zh-Hant/actions.json";
import errors from "./messages/zh-Hant/errors.json";

const catalog = {
  common,
  app,
  onboarding,
  settings,
  home,
  work,
  inbox,
  search,
  account,
  repo,
  code,
  issue,
  pull,
  review,
  actions,
  errors,
};

export type Catalog = typeof catalog;

export default catalog;
