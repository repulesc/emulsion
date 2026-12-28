import { useRef } from 'react';
import { Download, RotateCcw, Upload } from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { hasActiveCamera } from '../lib/cameraPhysics';
import { hasActivePreferences } from '../lib/matching';
import type { Locale } from '../types/film';
import type {
  ContrastPref,
  FastestApertureOption,
  HighlightsPref,
  IsoSettingOption,
  LightingPref,
  MaxShutterOption,
  QualityFloorPref,
  ShadowsPref,
  TexturePref,
} from '../types/user';

export function ProfileView() {
  const {
    state,
    t,
    setLocale,
    updatePreferences,
    resetPreferences,
    updateCamera,
    clearCamera,
    exportBackup,
    importBackup,
    cloudAvailable,
    cloudUser,
    cloudBusy,
    signInCloud,
    signOutCloud,
    syncCloudNow,
  } = useAppState();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const prefs = state.preferences;
  const camera = state.camera;
  const prefsActive = hasActivePreferences(prefs);
  const cameraActive = hasActiveCamera(camera) || Boolean(camera.name.trim());

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const raw = await file.text();
    importBackup(raw);
    e.target.value = '';
  };

  const locales: Array<{ id: Locale; label: string }> = [
    { id: 'en', label: 'EN' },
    { id: 'hu', label: 'HU' },
    { id: 'de', label: 'DE' },
    { id: 'es', label: 'ES' },
  ];

  const shutterOptions: MaxShutterOption[] = [500, 1000, 2000, 4000, 8000];
  const apertureOptions: Array<{ value: FastestApertureOption; label: string }> = [
    { value: 1.4, label: 'f/1.4' },
    { value: 1.7, label: 'f/1.7–1.8' },
    { value: 2, label: 'f/2' },
    { value: 2.8, label: 'f/2.8' },
    { value: 3.5, label: 'f/3.5+' },
  ];

  return (
    <div className="min-h-dvh bg-[#000000] pb-[calc(88px+env(safe-area-inset-bottom,0px))]">
      <header className="sticky top-0 z-20 bg-[#000000]/96 backdrop-blur-md border-b border-[#1C1C1E] pt-safe">
        <div className="max-w-2xl mx-auto px-4 py-3.5">
          <h1 className="text-[20px] font-semibold tracking-[-0.02em] text-[#F5F5F7]">
            {t.profile.title}
          </h1>
          <p className="text-[12.5px] text-[#6E6E73] mt-0.5">{t.profile.subtitle}</p>
        </div>
      </header>

      <main className="max-w-2xl mx-auto divide-y divide-[#1C1C1E]">
        {/* Section 1: Taste & Technical Preferences (Zero Sliders) */}
        <section className="px-4 py-5 flex flex-col gap-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-[13px] font-semibold text-[#F5F5F7] tracking-[-0.01em]">
                {t.profile.prefsTitle}
              </h2>
              <p className="text-[12px] text-[#6E6E73] mt-0.5">{t.profile.prefsNote}</p>
            </div>
            {prefsActive ? (
              <button
                type="button"
                onClick={resetPreferences}
                className="shrink-0 inline-flex items-center gap-1 text-[12px] text-[#A1A1A6] hover:text-[#F5F5F7] min-h-[32px]"
              >
                <RotateCcw className="w-3 h-3" strokeWidth={1.5} />
                <span>{t.profile.resetPrefs}</span>
              </button>
            ) : null}
          </div>

          <ChipGroup<ContrastPref>
            label={t.profile.groupContrast}
            value={prefs.contrast}
            options={[
              { value: 'low', label: t.profile.contrastLow },
              { value: 'balanced', label: t.profile.contrastBalanced },
              { value: 'high', label: t.profile.contrastHigh },
            ]}
            onChange={(contrast) => updatePreferences({ contrast })}
          />

          <ChipGroup<HighlightsPref>
            label={t.profile.groupHighlights}
            value={prefs.highlights}
            options={[
              { value: 'soft', label: t.profile.highlightsSoft },
              { value: 'crisp', label: t.profile.highlightsCrisp },
            ]}
            onChange={(highlights) => updatePreferences({ highlights })}
          />

          <ChipGroup<ShadowsPref>
            label={t.profile.groupShadows}
            value={prefs.shadows}
            options={[
              { value: 'deep', label: t.profile.shadowsDeep },
              { value: 'open', label: t.profile.shadowsOpen },
            ]}
            onChange={(shadows) => updatePreferences({ shadows })}
          />

          <ChipGroup<TexturePref>
            label={t.profile.groupTexture}
            value={prefs.texture}
            options={[
              { value: 'organic', label: t.profile.textureOrganic },
              { value: 'fine_crisp', label: t.profile.textureFineCrisp },
              { value: 'raw_gritty', label: t.profile.textureRawGritty },
            ]}
            onChange={(texture) => updatePreferences({ texture })}
          />

          <ChipGroup<QualityFloorPref>
            label={t.profile.groupQuality}
            value={prefs.qualityFloor}
            options={[
              { value: 'reliable_only', label: t.profile.qualityReliable },
              { value: 'open_experimental', label: t.profile.qualityExperimental },
            ]}
            onChange={(qualityFloor) => updatePreferences({ qualityFloor })}
          />

          <ChipGroup<LightingPref>
            label={t.profile.groupLighting}
            value={prefs.lighting}
            options={[
              { value: 'mixed', label: t.profile.lightingMixed },
              { value: 'bright_daylight', label: t.profile.lightingDaylight },
              { value: 'low_light', label: t.profile.lightingLowLight },
            ]}
            onChange={(lighting) => updatePreferences({ lighting })}
          />
        </section>

        {/* Section 2: Camera Physics Profile (Strictly functional parameters) */}
        <section className="px-4 py-5 flex flex-col gap-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-[13px] font-semibold text-[#F5F5F7] tracking-[-0.01em]">
                {t.profile.cameraTitle}
              </h2>
              <p className="text-[12px] text-[#6E6E73] mt-0.5">{t.profile.cameraNote}</p>
            </div>
            {cameraActive ? (
              <button
                type="button"
                onClick={clearCamera}
                className="shrink-0 text-[12px] text-[#A1A1A6] hover:text-[#F5F5F7] min-h-[32px]"
              >
                {t.profile.clearCamera}
              </button>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="camera-name"
              className="block text-[11px] font-mono-tech uppercase tracking-[0.06em] text-[#6E6E73] mb-1.5"
            >
              {t.profile.cameraNameLabel}
            </label>
            <input
              id="camera-name"
              type="text"
              maxLength={60}
              value={camera.name}
              onChange={(e) => updateCamera({ name: e.target.value })}
              placeholder={t.profile.cameraNamePlaceholder}
              className="w-full h-[42px] px-3 bg-[#0A0A0C] border border-[#2C2C2E] rounded-[8px] text-[14px] text-[#F5F5F7] placeholder:text-[#6E6E73] focus:outline-none focus:border-[#F5F5F7]"
            />
          </div>

          <ChipGroup<MaxShutterOption>
            label={t.profile.maxShutterLabel}
            value={camera.maxShutter}
            mono
            options={shutterOptions.map((val) => ({ value: val, label: `1/${val}` }))}
            onChange={(maxShutter) => updateCamera({ maxShutter })}
          />

          <ChipGroup<FastestApertureOption>
            label={t.profile.fastestApertureLabel}
            value={camera.fastestAperture}
            mono
            options={apertureOptions}
            onChange={(fastestAperture) => updateCamera({ fastestAperture })}
          />

          <ChipGroup<IsoSettingOption>
            label={t.profile.isoSettingLabel}
            value={camera.isoSetting}
            options={[
              { value: 'manual', label: t.profile.isoManual },
              { value: 'dx_auto', label: t.profile.isoDxAuto },
            ]}
            onChange={(isoSetting) => updateCamera({ isoSetting })}
          />
        </section>

        {/* Section 3: Language Switcher */}
        <section className="px-4 py-5">
          <h2 className="text-[13px] font-semibold text-[#F5F5F7] tracking-[-0.01em] mb-3">
            {t.profile.languageTitle}
          </h2>
          <div className="grid grid-cols-4 gap-2">
            {locales.map((item) => {
              const active = state.locale === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setLocale(item.id)}
                  aria-pressed={active}
                  className={`h-[42px] rounded-[8px] border font-mono-tech text-[13px] font-medium transition-colors ${
                    active
                      ? 'bg-[#F5F5F7] border-[#F5F5F7] text-[#000000]'
                      : 'bg-[#0A0A0C] border-[#2C2C2E] text-[#A1A1A6] hover:text-[#F5F5F7]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </section>

        {/* Section 4: Backup & Optional Cloud Sync */}
        <section className="px-4 py-5 flex flex-col gap-5">
          <div>
            <h2 className="text-[13px] font-semibold text-[#F5F5F7] tracking-[-0.01em]">
              {t.profile.backupTitle}
            </h2>
            <p className="text-[12px] text-[#6E6E73] mt-0.5">{t.profile.backupNote}</p>
            <div className="mt-3 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={exportBackup}
                className="h-[42px] rounded-[8px] border border-[#2C2C2E] bg-[#0A0A0C] text-[13px] text-[#F5F5F7] hover:border-[#6E6E73] inline-flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4 text-[#A1A1A6]" strokeWidth={1.5} />
                <span>{t.profile.exportJson}</span>
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="h-[42px] rounded-[8px] border border-[#2C2C2E] bg-[#0A0A0C] text-[13px] text-[#F5F5F7] hover:border-[#6E6E73] inline-flex items-center justify-center gap-2"
              >
                <Upload className="w-4 h-4 text-[#A1A1A6]" strokeWidth={1.5} />
                <span>{t.profile.importJson}</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleImportFile}
                className="hidden"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-[#1C1C1E]">
            <h3 className="text-[12px] font-medium text-[#A1A1A6]">{t.profile.syncTitle}</h3>
            {!cloudAvailable ? (
              <p className="text-[12px] text-[#6E6E73] mt-1">{t.profile.syncNotConfigured}</p>
            ) : cloudUser ? (
              <div className="mt-2 flex flex-col gap-2.5">
                <p className="text-[12.5px] text-[#D1D1D6]">
                  {t.profile.syncSignedInAs(cloudUser.email)}
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    disabled={cloudBusy}
                    onClick={syncCloudNow}
                    className="h-[40px] rounded-[8px] bg-[#F5F5F7] text-[#000000] text-[13px] font-medium disabled:opacity-50"
                  >
                    {t.profile.syncNow}
                  </button>
                  <button
                    type="button"
                    disabled={cloudBusy}
                    onClick={signOutCloud}
                    className="h-[40px] rounded-[8px] border border-[#2C2C2E] bg-[#0A0A0C] text-[#A1A1A6] text-[13px] hover:text-[#F5F5F7] disabled:opacity-50"
                  >
                    {t.profile.signOut}
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-1.5 flex flex-col gap-2.5">
                <p className="text-[12px] text-[#6E6E73]">{t.profile.syncSignedOut}</p>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    disabled={cloudBusy}
                    onClick={() => signInCloud('google')}
                    className="h-[40px] rounded-[8px] border border-[#2C2C2E] bg-[#0A0A0C] text-[12.5px] text-[#F5F5F7] hover:border-[#6E6E73] disabled:opacity-50"
                  >
                    {t.profile.signInGoogle}
                  </button>
                  <button
                    type="button"
                    disabled={cloudBusy}
                    onClick={() => signInCloud('apple')}
                    className="h-[40px] rounded-[8px] border border-[#2C2C2E] bg-[#0A0A0C] text-[12.5px] text-[#F5F5F7] hover:border-[#6E6E73] disabled:opacity-50"
                  >
                    {t.profile.signInApple}
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

function ChipGroup<T extends string | number>({
  label,
  value,
  options,
  mono = false,
  onChange,
}: {
  label: string;
  value: T | null;
  options: Array<{ value: T; label: string }>;
  mono?: boolean;
  onChange: (next: T | null) => void;
}) {
  return (
    <div>
      <div className="text-[11px] font-mono-tech uppercase tracking-[0.06em] text-[#6E6E73] mb-2">
        {label}
      </div>
      <div className="flex flex-wrap gap-1.5">
        {options.map((opt) => {
          const active = value === opt.value;
          return (
            <button
              key={String(opt.value)}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(active ? null : opt.value)}
              className={`min-h-[38px] px-3 rounded-[8px] border text-[12.5px] font-medium transition-colors ${
                mono ? 'font-mono-tech' : ''
              } ${
                active
                  ? 'bg-[#F5F5F7] border-[#F5F5F7] text-[#000000]'
                  : 'bg-[#0A0A0C] border-[#2C2C2E] text-[#A1A1A6] hover:text-[#F5F5F7]'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
