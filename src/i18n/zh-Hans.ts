import common from "./messages/zh-Hans/common.json";
import app from "./messages/zh-Hans/app.json";
import onboarding from "./messages/zh-Hans/onboarding.json";
import settings from "./messages/zh-Hans/settings.json";
import home from "./messages/zh-Hans/home.json";
import work from "./messages/zh-Hans/work.json";
import inbox from "./messages/zh-Hans/inbox.json";
import search from "./messages/zh-Hans/search.json";
import account from "./messages/zh-Hans/account.json";
import repo from "./messages/zh-Hans/repo.json";
import code from "./messages/zh-Hans/code.json";
import issue from "./messages/zh-Hans/issue.json";
import pull from "./messages/zh-Hans/pull.json";
import review from "./messages/zh-Hans/review.json";
import actions from "./messages/zh-Hans/actions.json";
import errors from "./messages/zh-Hans/errors.json";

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
