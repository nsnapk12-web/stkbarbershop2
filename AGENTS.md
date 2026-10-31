<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Keep shared navigation and seasonal decoration in site components; use the local-date holiday helper only after mount to avoid hydration mismatches.
- Use the shared Button variants for interactive controls and global semantic press/glass tokens so feedback and accessibility remain consistent.
- Wrap the app in MotionConfig with user reduced-motion preference, and explicitly suppress decorative motion and rotation when reduced motion is requested.
