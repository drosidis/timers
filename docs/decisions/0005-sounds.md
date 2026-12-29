# ADR-0005: Five built-in sounds, made in code

Status: accepted, 2026-12-29

## Context

Adds to ADR-0003. The app had one short, quiet note, made for the night. By day, or from another room, it is easy to miss. Different timers need different sounds.

## Decision

- Each timer has one of five sounds, from quiet and short to loud and long: Note, Chime, Bowl, Bell and Alarm. New timers, and those saved before there was a choice, use Note.
- The sounds are generated with Web Audio from a list of tones. There are no audio files, and users can't add their own.
- Choosing a sound plays it.
- No sound repeats until it is stopped: the longest lasts 8 seconds. Stop and Repeat end a timer's sound at once.
- When several timers are found to have ended at the same moment, only the loudest sound plays.
- The 5-second limit of ADR-0003 holds for every sound.

## Consequences

- A new sound is one entry in a list, and works offline without a download. Its place in the list says how loud it is.
- Realistic sounds, such as birds or a piano, would need audio files.
- Trying out sounds makes noise, also at night. The list says that it goes from quiet to loud.
- How loud a sound really is still follows the phone's media volume.
