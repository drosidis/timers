import { useEffect } from 'react';
import { previewSound, stopPreview } from '../device/sound';
import { sounds, type SoundId } from '../sounds';
import './SoundPicker.css';

type Props = {
  soundId: SoundId;
  onChoose: (id: SoundId) => void;
};

/** Plays each sound as it is tapped. */
export function SoundPicker({ soundId, onChoose }: Props) {
  useEffect(() => stopPreview, []);

  return (
    <fieldset className="sounds">
      <legend>Sound, from quiet to loud</legend>
      <div className="sound-options">
        {sounds.map((sound) => (
          <label key={sound.id} className="sound">
            <input
              type="radio"
              name="sound"
              checked={sound.id === soundId}
              onChange={() => onChoose(sound.id)}
              // Not in onChange: tapping the chosen sound plays it again.
              onClick={() => void previewSound(sound.id)}
            />
            {sound.name}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
