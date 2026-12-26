---
name: mtt-filmmaking
description: Develop, direct, and manage original films from treatment to delivery. Use for screenplay and scene breakdowns, continuity bibles, shot lists, image and video prompts, AI filmmaking, dialogue and lip sync, B-roll, trailers, editing, media recovery, and production handoffs.
metadata: { "openclaw": { "emoji": "🎬" } }
---

# MTT Filmmaking

Develop and direct original films with the filmmaker. Preserve the approved story, performances, and visual identity through production. Apply this workflow to the requested scene or deliverable and use the film's own bible for creative decisions.

## 1. Establish the production record

- Read the approved treatment, screenplay, visual bible, continuity frames, and current cut or register when available. Use the latest approved version. Flag discrepancies with their sources and leave gaps open when the record is incomplete. Mark new ideas as proposals.
- Keep a master register with the chronological outline, intended screen order, scene IDs, titles, dates, locations, characters and factions, approved assets, vehicles and technology, completed and approved footage, dialogue and sound needs, open tasks, continuity rules, and current priorities. A flashback can occupy different positions in chronology and screen order.
- Give each sequence its own working thread or board. Keep the master record current with decisions, approved references, and results. Update the scene revision and link the current cut when an edit changes.
- For historical and alternate-history stories, label documented events, attributed testimony, unverified claims, and fictional dramatization. Track the exact source and what it supports. For each external clip or still record its original page or archive ID, creator and production credits, required credit wording, license or permission status, and where it appears in the cut. Preserve all requested credit roles when supplied.

## 2. Break down the sequence

1. State what changes in the scene, whose point of view matters, and what the audience must understand by the cut. Draft or revise dialogue in screenplay form when requested.
2. Identify approved cast, voices, costumes, sets, props, geography, and technology needed. Specify the scene's entry and exit, including the adjoining frames or audio cues. Resolve the anchor references before spending on motion.
3. Build a numbered shot list. Cover the establishing view, the story action, and the consequence with the minimum shots the scene needs. Use reactions, inserts, room tone, and off-screen dialogue where they help continuity or performance. Plan B-roll in separate clips with a purpose, such as establishing place, compressing time, or bridging an edit.
4. For a trailer or high-energy montage, choose a temporary or cleared cue early. Cut five or six beats against it before polishing. Check whether the viewer can follow the escalation and whether the quiet images give the action room. For spoken scenes, build around the performance and dialogue timing.

## 3. Anchor the shot to a plate

- Start with an approved still or a clean frame from the preceding clip. Use the final approved frame explicitly when extending a shot. Supply character, costume, vehicle, or location references in the appropriate input slots when supported. Preserve screen direction, lens perspective, blocking, eyelines, weather, light, and geography across the cut.
- Let the plate establish the world. Give motion generation one primary action and normally one major new element. Specify what moves, direction and speed, the camera operator's position and movement, foreground and background motion, and the landing frame. For a structural change, define where it begins and what it reveals or occludes.
- Start with about five seconds for high action. Use roughly ten seconds when the action needs to unfold or the edit needs handles. Use longer takes for a deliberate performance or staging reason. Cut high-energy fragments to roughly one to four seconds when that serves the rhythm. Trim to the useful action.
- Specify a photographic look through lens behavior, practical or natural light, materials, weathering, and human behavior. Use a 35 mm anamorphic live-action look when it suits the film. Repeat the approved palette wording across prompts in the same sequence. Keep negative constraints short and tied to known failure modes.
- For the grounded reportage look studied through the *Nuremberg* reference, use muted color, physical foreground occlusion, and irregular human camera shake when the scene calls for it. A camera can lag the action, overshoot, and recover. Use a controlled hold for spatial orientation and alternate physical vantage points. Draw on observable filmmaking choices and label any claims about another creator's workflow as confirmed or inferred.
- To sell scale, move near debris through frame quickly and let distant masses shift slowly. Keep fixed landmarks coherent. Intercut large-scale action with human consequences where it helps the audience locate and feel the event. Use restrained grain, gate weave, selective halation, and focus behavior to support the plate.

### Shot brief and prompt

For each shot, record **scene and shot ID, editorial purpose, source references, source and cut durations, framing and camera movement, subject action, surroundings and depth, landing frame, continuity constraints, audio, and delivery format**. Write the copy-ready prompt in this order:

1. Starting plate and shot scale.
2. Primary action and timing.
3. Camera movement, screen direction, and depth cues.
4. Lighting, palette, and physical atmosphere.
5. Elements to preserve, targeted negatives, and final frame.

Assign durations and aspect ratio in the generator when controls exist. Log the model, settings, exact prompt, reference IDs, and result. A short test resolves the hardest dependency before a batch. If a take fails, identify the specific defect, change its likely cause, and rerun that shot.

## 4. Treat sound as a production asset

- Transcribe and check dialogue against the original take. For a new speaking shot, approve the words, voice, and delivery first. Keep a voice ID or reference, direction notes, and a clean audio file for each recurring character. Use separate speaker stems for multi-person scenes and sync manageable lines or shots. Test visible mouths and timing before rendering a full scene.
- When existing voices work and the audio sounds grainy, try gentle restoration on a copy and compare it against the original under the scene mix. Keep the original sound and picture. Reach for replacement dialogue when the words, performance, or recording need it.
- Keep dialogue, music, ambience, and effects available as separate stems. Build location and scale with room tone, distance, direction, close-pass rattles, and selective silence. Let a cue or audio bridge carry a title transition when that serves the cut. Check intelligibility, lip sync, level changes, and transitions in the assembled sequence.

## 5. Choose the tool for the shot

- **Midjourney or ChatGPT image generation** for master stills, location plates, and visual development. Save the approved frame and any crop or grade used as input.
- **Venice** for performance, action, and multi-reference shots where the selected model accepts the required inputs. Confirm whether it can use video, audio, or a final frame before counting on continuity.
- **Higgsfield** for controlled motion, archival-style inserts, and short continuity tests. Verify that the selected lip-sync route accepts the existing footage and the intended audio. If it offers a single voice per pass, split by speaker or shot and reassemble against the approved audio.
- **Runway** for small batches of lead-in B-roll and targeted changes to footage. Test one clip before applying a replacement across a scene. Protect the frame, grading, timing, and performance of the rest of the shot.
- **Dzine** for still edits, expansion, or reframing and footage fixes when the available model suits the job. Inspect the edges and identity before reuse. Upscale selected takes after checking whether the source detail survives.
- **ElevenLabs and FL Studio** for voice work, transcription or audio assets where supported, score, and audio processing. **Filmora** for the timeline, composites, reframing, grading, mixing, and delivery. **FilmStack** can hold draft documents, shot plans, and production records. Use equivalent tools when they preserve the same inputs and deliverables.

Check the actual model and route for current input support, duration, resolution, and audio options when they matter. Record the exported dimensions. Label upscaled outputs accordingly. Confirm user authorization before starting paid jobs or sending source assets to an external service.

## 6. Review, preserve, and hand off

- Track each take as **planned, queued, rendered, in review, approved, or needs revision**. Record a failed attempt and why it failed. Approval belongs to a specific version, and a render can be absent from the current cut. Keep references and resulting files accessible through stable names or links.
- Review the head, tail, and action in the timeline. Check face and voice identity, wardrobe, object geometry, continuity across the cut, timing, image artifacts, sound, and usable edit handles. Compare a changed clip to its source before replacing the edit. Check the final aspect, frame rate, resolution, color, and audio.
- Keep originals, working copies, and approved masters in stable project folders. Preserve high-quality and alpha-bearing masters when making compatible edit proxies. When footage goes offline, check its exact original filename and path, look in the project and source drives, and use thumbnails or reference frames to confirm ambiguous matches. Compare Filmora saves to distinguish a missing source from a missing timeline edit. Relink and verify playback before treating the problem as resolved.
- Hand off the approved revision, shot list, reference IDs or links, exact prompts, audio stems or requirements, status and blockers, and the next production priority. Include uncertain matches or incomplete credits so the next person can verify them.

## Project profiles

A film can keep its own profile of rules that apply only to it. Load a profile only when working on that film; its approved masters govern.

- [*Rise of the White Hats*](references/rise-of-the-white-hats.md) (Frequency Entanglement Productions)
