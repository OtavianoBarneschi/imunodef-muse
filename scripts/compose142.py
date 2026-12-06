"""Render the game's original loops. Python standard library and FFmpeg only."""

from array import array
from concurrent.futures import ProcessPoolExecutor
from dataclasses import dataclass
from math import exp, sin, sqrt, tau
from pathlib import Path
from tempfile import TemporaryDirectory
import subprocess
import wave

RATE = 24000
BARS = 16


@dataclass(frozen=True)
class Track:
    slug: str
    bpm: int
    voice: str
    chords: tuple
    motif: tuple
    bass: tuple
    pulse: tuple


# Motif events are (beat, chord tone, length in beats).
TRACKS = (
    Track('membrana', 74, 'glass',
          ((50, 53, 57, 64), (48, 55, 59, 62), (46, 53, 57, 60), (48, 52, 55, 62)),
          ((.5, 0, .8), (1.5, 2, .6), (2.25, 3, 1.2), (3.5, 2, .6)),
          (0, 2.5), (0, 3.5)),
    Track('tecidos', 86, 'marimba',
          ((48, 52, 55, 62), (45, 48, 52, 59), (50, 53, 57, 64), (43, 47, 50, 57)),
          ((0, 2, .72), (.75, 0, .5), (1.75, 1, .62), (2.5, 3, .8), (3.5, 2, .56)),
          (0, 1.5, 2.75), (0, 2, 3.25)),
    Track('sinapses', 82, 'felt',
          ((52, 55, 59, 66), (48, 52, 55, 62), (50, 54, 57, 64), (47, 51, 54, 57)),
          ((.25, 1, .56), (1, 3, .74), (2, 2, .65), (2.75, 0, 1.1)),
          (0, 2.25), (1.5, 3)),
    Track('homeostase', 96, 'felt',
          ((45, 48, 52, 59), (41, 45, 48, 52), (48, 52, 55, 62), (43, 47, 50, 57)),
          ((0, 0, .75), (1.25, 1, .57), (2, 2, 1), (3.25, 3, .75)),
          (0, 1.5, 2.5, 3.5), (0, 1.75, 2.5, 3.5)),
    Track('fluxo', 104, 'marimba',
          ((50, 53, 57, 64), (53, 57, 60, 67), (48, 52, 55, 62), (45, 48, 52, 59)),
          ((.5, 2, .56), (1.25, 3, .6), (2.25, 1, .56), (2.75, 2, .56), (3.5, 0, .65)),
          (0, 1.25, 2, 3.25), (0, 1.5, 2.75, 3.5)),
    Track('biofilme', 84, 'reed',
          ((38, 41, 45, 52), (39, 43, 46, 53), (34, 38, 41, 48), (36, 40, 43, 50)),
          ((0, 0, 1.4), (2, 1, .77), (3.25, 2, 1.05)),
          (0, 1, 2.5, 3.5), (0, 1.5, 2, 3.25)),
    Track('severa', 108, 'reed',
          ((40, 43, 47, 54), (41, 45, 48, 55), (36, 40, 43, 50), (38, 42, 45, 52)),
          ((0, 2, .65), (1, 1, .67), (1.75, 0, .86), (3, 3, .78)),
          (0, .75, 2, 2.75, 3.5), (0, 1.5, 2, 3.5)),
    Track('infinito', 92, 'glass',
          ((45, 48, 52, 59), (47, 50, 54, 57), (48, 52, 55, 62), (43, 47, 50, 57)),
          ((.25, 0, .69), (1.25, 2, .7), (2, 3, .7), (2.75, 1, 1.03)),
          (0, 1.75, 2.5, 3.5), (0, 2, 2.75, 3.5)),
)

# Attack, release, decay, second harmonic, third harmonic, slow detune.
VOICES = {
    'pad': (.43, .8, .34, .17, .07, .17),
    'glass': (.012, .27, 3.6, .18, .12, .09),
    'marimba': (.006, .22, 3.9, .10, .27, .03),
    'felt': (.019, .31, 2.8, .30, .11, .12),
    'reed': (.042, .28, 2.0, .24, .13, .16),
    'bass': (.024, .15, 1.4, .38, .12, .00),
}


def note(mix, start, duration, pitch, volume, voice):
    attack, release, decay, second, third, detune = VOICES[voice]
    length = round(duration * RATE)
    origin = round(start * RATE)
    step = tau * 440 * 2 ** ((pitch - 69) / 12) / RATE
    fade_in = 1 / (attack * RATE)
    fade_out = 1 / (release * RATE)
    falloff = -decay / length
    for tick in range(length):
        envelope = min(1, tick * fade_in, (length - tick) * fade_out)
        phase = step * tick
        harmonic = sin(phase) + second * sin(phase * 2.003) + third * sin(phase * 3.007)
        if detune:
            harmonic += detune * sin(phase * .995 + .65)
        mix[(origin + tick) % len(mix)] += volume * envelope * exp(tick * falloff) * harmonic


def pulse(mix, start, volume, muted=False):
    origin = round(start * RATE)
    length = round(RATE * (.09 if muted else .18))
    for tick in range(length):
        t = tick / RATE
        swell = min(1, t * 430) * exp(-t * (40 if muted else 23))
        if muted:
            tone = .58 * sin(tau * 288 * t) + .25 * sin(tau * 417 * t)
        else:
            tone = sin(tau * (61 * t + 1.9 * (1 - exp(-t * 33)))) + .2 * sin(tau * 145 * t)
        mix[(origin + tick) % len(mix)] += volume * swell * tone


def render(track, destination):
    beat = 60 / track.bpm
    seconds = BARS * beat * 4
    mix = array('f', [0]) * round(RATE * seconds)
    gentle = track.slug in ('membrana', 'tecidos', 'sinapses')
    for bar in range(BARS):
        at = bar * beat * 4
        chord = track.chords[(bar // 2) % len(track.chords)]
        midsection = 8 <= bar < 12
        if bar % 2 == 0:
            for string, pitch in enumerate(chord):
                note(mix, at + .07 * string, beat * 8.55, pitch, .023, 'pad')

        for index, offset in enumerate(track.bass):
            gain = (.047 if gentle else .071) * (.91 if index else 1)
            pitch = chord[0] - (0 if chord[0] < 43 else 12)
            if midsection and index == len(track.bass) - 1:
                pitch += 7
            span = min(.78, 3.97 - offset) * beat
            note(mix, at + beat * offset, span, pitch, gain, 'bass')

        for index, offset in enumerate(track.pulse):
            if bar == 15 and index > 1:
                break
            pulse(mix, at + beat * offset, (.028 if gentle else .057) * (1 if index == 0 else .66),
                  muted=index % 2 == 1)

        if bar % 2 == 0:
            phrase = track.motif
        else:
            first, *rest = track.motif
            answer = rest[-1]
            phrase = ((.85, answer[1], .75), (2.1, first[1], 1.02))
        for index, (offset, tone, duration) in enumerate(phrase):
            pitch = chord[tone] + (24 if chord[0] < 43 else 12)
            accent = .077 if index == 0 else .062
            start = at + beat * offset
            note(mix, start, (duration + .19) * beat, pitch, accent, track.voice)
            note(mix, start + beat * .7, duration * beat, pitch, .013, track.voice)
            if midsection and index == 0:
                note(mix, start + beat * .35, .75 * beat, chord[1] + 19, .023, 'glass')

    rms = sqrt(sum(sample * sample for sample in mix) / len(mix))
    peak = max(map(abs, mix))
    gain = min(.067 / rms, .44 / peak)
    pcm = array('h', (round(sample * gain * 32767) for sample in mix))
    with TemporaryDirectory() as directory:
        temp = Path(directory)
        wav_file = temp / (track.slug + '.wav')
        encoded = temp / (track.slug + '.mp3')
        with wave.open(str(wav_file), 'wb') as wav:
            wav.setparams((1, 2, RATE, 0, 'NONE', 'not compressed'))
            wav.writeframes(pcm.tobytes())
        subprocess.run([
            'ffmpeg', '-hide_banner', '-loglevel', 'error', '-y',
            '-i', str(wav_file), '-b:a', '40k', str(encoded),
        ], check=True)
        (destination / encoded.name).write_bytes(encoded.read_bytes())
    return track.slug, round(seconds, 1)


if __name__ == '__main__':
    output = Path('jogo/assets/trilha142')
    output.mkdir(parents=True, exist_ok=True)
    with ProcessPoolExecutor(max_workers=4) as pool:
        for filename, duration in pool.map(render, TRACKS, (output,) * len(TRACKS)):
            print(filename, duration, flush=True)
