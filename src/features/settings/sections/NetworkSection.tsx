import { setPreferences, usePreferences } from "@/data/preferences";
import { parseProxyOrigin } from "@/data/proxy";
import { useT } from "@/i18n/index.tsx";
import { ListSection } from "@/ui/ListRow.tsx";
import { Switch } from "@/ui/Switch.tsx";
import { TextField } from "@/ui/TextField.tsx";
import styles from "../Settings.module.css";

function ProxyField(props: { label: string; value: string; onChange: (origin: string) => void }) {
  return (
    <TextField
      label={props.label}
      value={props.value}
      inputMode="url"
      autoCapitalize="none"
      onChange={(origin) => {
        const parsed = parseProxyOrigin(origin);
        if (parsed !== null) props.onChange(origin);
      }}
    />
  );
}

export function NetworkSection() {
  const t = useT();
  const { apiProxy, downloadProxy } = usePreferences();
  return (
    <>
      <ListSection footer={t("settings.network.footer")}>
        <li className={styles.control}>
          <Switch
            isSelected={apiProxy.enabled}
            onChange={(on) => {
              setPreferences({ apiProxy: { ...apiProxy, enabled: on } });
            }}
          >
            {t("settings.network.api.toggle")}
          </Switch>
        </li>
        <li className={styles.control}>
          <ProxyField
            label={t("settings.network.origin")}
            value={apiProxy.origin}
            onChange={(origin) => {
              setPreferences({ apiProxy: { ...apiProxy, origin } });
            }}
          />
        </li>
      </ListSection>
      <ListSection>
        <li className={styles.control}>
          <Switch
            isSelected={downloadProxy.enabled}
            onChange={(on) => {
              setPreferences({ downloadProxy: { ...downloadProxy, enabled: on } });
            }}
          >
            {t("settings.network.download.toggle")}
          </Switch>
        </li>
        <li className={styles.control}>
          <ProxyField
            label={t("settings.network.origin")}
            value={downloadProxy.origin}
            onChange={(origin) => {
              setPreferences({ downloadProxy: { ...downloadProxy, origin } });
            }}
          />
        </li>
      </ListSection>
    </>
  );
}
