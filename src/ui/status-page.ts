import { copy } from "../config/copy";
import { publicErrorMessage } from "../config/public-error";

export type StatusAction = {
  href: string;
  label: string;
};

function homeAction(): StatusAction {
  return { href: "/", label: copy.backToHome };
}

export function notFoundStatus(): {
  code: string;
  title: string;
  body: string;
  action: StatusAction;
} {
  return {
    code: "404",
    title: copy.notFoundTitle,
    body: copy.notFoundHelp,
    action: homeAction(),
  };
}

export function pageErrorStatus(): {
  title: string;
  body: string;
  retry: string;
} {
  return {
    title: publicErrorMessage("page"),
    body: copy.pageFailureHelp,
    retry: copy.tryAgain,
  };
}

export function historyNotFoundStatus(): {
  code: string;
  title: string;
  body: string;
  action: StatusAction;
} {
  return {
    code: "404",
    title: copy.historyUnavailable,
    body: copy.historyUnavailableHelp,
    action: homeAction(),
  };
}

export function historyErrorStatus(): {
  title: string;
  body: string;
  retry: string;
} {
  return {
    title: copy.historyLoadFailure,
    body: copy.historyLoadFailureHelp,
    retry: copy.tryAgain,
  };
}
