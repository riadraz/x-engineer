# Definition of done

An issue is closed only when every line below is true. If a line does not apply, tick it and say why in a comment.

1. **Acceptance criteria are met and tested.** Say in a comment what was tested, and what was not.
2. **It works on a phone**, if it has a screen.
3. **No secrets, access keys or personal data** are in the code, files, issue or pull request. This repository is public.
4. **A rollback step is written** for anything that goes to production. Merging to `main` redeploys the live website, so a merge counts. The usual rollback is to revert the merge commit. AWS changes need their own step, because merging does not deploy them.
5. **The backlog is updated.**

New issues get this list as checkboxes from the [work item form](ISSUE_TEMPLATE/work-item.yml). If you change one, change the other.
