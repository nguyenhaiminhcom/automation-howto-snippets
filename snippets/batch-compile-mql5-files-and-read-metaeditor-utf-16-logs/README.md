# How to batch compile MQL5 and read UTF-16 MetaEditor logs

Call MetaEditor /compile once per file with its own /log, decode the log as UTF-16, and pass only when the Result line reports 0 errors.

Full explanation: [https://nguyenhaiminh.com/en/howto/batch-compile-mql5-files-and-read-metaeditor-utf-16-logs](https://nguyenhaiminh.com/en/howto/batch-compile-mql5-files-and-read-metaeditor-utf-16-logs)

## Files

- `compile_all.py`: the code from the post, unchanged. Python 3 script for Windows. The test fakes MetaEditor; it does not compile real MQL5 files.
- `test_compile_all.py`: tests.

## Use

```
python compile_all.py "C:Program FilesMetaTrader 5MetaEditor64.exe" "C:YOUR_SOURCE_DIR"
```

## Test

From the repository root:

```
npm run test:py
```
