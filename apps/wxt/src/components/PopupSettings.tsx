import { Button } from "@repo/ui/button";
import { Input } from "@repo/ui/input";
import { Switch } from "@repo/ui/switch";
import { SERVER_URL_PATTERN } from "@/lib/server-address/server-address.utils";

/** The browser checks `pattern` when the form is sent, and says what is wrong next to the field. */
function ServerForm() {
	return (
		<form class="popup__field" x-on:submit="submitServerUrl">
			<label class="popup__note" for="server-url">
				Server: your camera picture is sent to this address
			</label>
			<p id="server-url-hint" class="popup__note">
				Use https://, or http:// only for localhost
			</p>
			<div class="popup__input-row">
				<Input
					id="server-url"
					name="server"
					pattern={SERVER_URL_PATTERN}
					title="https://, or http:// only for localhost"
					placeholder="http://localhost:3001"
					spellcheck="false"
					autocapitalize="none"
					x-bind:aria-describedby="serverUrlDescribedBy"
					x-bind:value="serverUrl"
				/>
				<Button type="submit" x-text="serverSaveText">
					Save
				</Button>
			</div>
			<p
				id="server-url-error"
				class="popup__note"
				role="alert"
				x-show="isServerUrlRefused"
				x-cloak=""
			>
				Not saved: use https://, or http:// only for localhost
			</p>
		</form>
	);
}

/** The note describes the list instead of being part of its name. */
function CompressionField() {
	return (
		<div class="popup__field">
			<label class="popup__note" for="video-compression">
				Video compression
			</label>
			<select
				id="video-compression"
				class="popup__select"
				aria-describedby="video-compression-note"
				x-bind:value="compression"
				x-on:change="changeCompression"
			>
				<option value="vp9" x-text="vp9Label" x-bind:disabled="isVp9Disabled" />
				<option
					value="h264"
					x-text="h264Label"
					x-bind:disabled="isH264Disabled"
				/>
				<option value="av1" x-text="av1Label" x-bind:disabled="isAv1Disabled" />
				<option value="off">Off (localhost only): 0%</option>
			</select>
			<p id="video-compression-note" class="popup__note">
				Error is compared with raw video, measured on one short recording.
				Compression needs ffmpeg on the server. Takes effect the next time the
				camera starts.
			</p>
		</div>
	);
}

/** The screen behind the gear: how the extension talks to the server and what the preview shows. */
export function PopupSettings() {
	return (
		<section class="popup__block" x-show="isSettingsOpen" x-cloak="">
			<ServerForm />
			<CompressionField />
			<Switch
				title="Draw the face points that Spectra found over your picture"
				x-bind:aria-checked="maskChecked"
				x-on:click="toggleMask"
			>
				Show face mask
			</Switch>
			<Switch
				title="Print what Spectra sends back to the browser console"
				x-bind:aria-checked="showLogsChecked"
				x-on:click="toggleLogs"
			>
				Show logs
			</Switch>
			<Switch
				title="Send errors of this extension and its startup times to Sentry"
				x-bind:aria-checked="crashReportsChecked"
				x-on:click="toggleCrashReports"
			>
				Send crash reports
			</Switch>
		</section>
	);
}
