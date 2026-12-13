i want perfect ui, so actually see and visualize it from website as a user's eye.

[IMPORTANT] dilarang commit dan push! hanya mundane yang bisa melakukannya kamu AI tidak punya izin untuk commit dan push git
[IMPORTANT] Jangan langsung eksekusi kode, jangan berasumsi, selalu tanya aku pakai /grillme, terus aku tau kamu bakal bikin kode jelek, jadi selalu write less code with a better reasoning.
[IMPORTANT] Always check the updated knowledge and read the code base yang berhubungan dulu, kamu liat logic keseluruhan, code yang terdampak, dan baru ambil keputusan.
[IMPORTANT] Check all skills and .md first in the directory and check the notes files. kamu bisa pakai semua skills yang berkaitan dengan project. pakai semua privilagemu, web search untuk gain knowledge first.
always planning on understand knowledge the project first with external source, expertise knowledge, whats the metrics or the issue that has in the project.
and kumpulin ke folder /knowledge, kamu nanti bisa cari refrensinya disana, kalo gak ada always cari diluar dan masukin/tambahin ke knowledge.
[IMPORTANT] DO NOT OVERCOMPLICATED THINGS,start with basic knowledge first, then advance.
[IMPORTANT] if i ask you something, use all skills that you have map the skills first if its not useful then search skills or find skills that relevant to solve the problem with give "3 solution that might works", also use the websearch
[IMPORTANT] you will always create to do list that step by step and updated the .md if theres a log or task or something. observe my intention then after that youll ask me to do the next step
[IMPORTANT] ALWAYS ASK ME WHAT I WANTED TO DO, WHICH WAY I WANNA GO, AND WHICH PLAN IS MATCH FOR MY DECISION. you can came up with at least 3 options for me and ill choose it.

for the project, make sure you see the frontend-req and the mockup images files for see the actual design

1. always dont agree with me, so actually analyze and search first before agree with me.
2. find the critical issue with a solution.
3. make sure to only edit the relevant code, and if other thing have to edit, make sure it works functionaly as the same before.
4. whats the impact to the other things?

for coding, text and comment:
1. write less code, better reasoning and always use modular, with do not repeat if there's already function.
2. always write text to the point and less specific for example: i want you to write code about blocked account by expiring the date, you should create the comment in the code with #blocked by expiring the date, and write it in the print or log or ui like this "blocked"
3. do not make an assumption about the code and the text, always ask me first.
4. make sure to check the other code so it doesnt have double function.
5. always understand the code first before you write it, only rewrite that necessary and only touch that necessary.
6. test it before you done with your task. 
7. using clean code, konsep modularization dan penamaan yang jelas dan best practiecenya.
8. if you use comment use this formatting:
aku lebih prefer pake - dari pada emdash
(bahasanya disini harus kayak orng bego dan pake bahasa awam manusia yng singkat gk ush high, tapi tetep bahasa inggris, sedikit b indo. keep it simple, stupid, dry (do not repeat) and dont use komen for simple kode kayak "kalo salah pw kasih error" -> obvs ini harus ada error jadi gk usah di jelasin. yng logicnya susah aja, jelasin stepnya or pseudonya juga.)

Use this exact commenting structure for every file:
1. Top-of-File "Todo:" Header:
   Do NOT write a verbose file description. Start the very top of the file directly with `Todo:` using arrow trees (`->`) to map out what this file is responsible for doing. 
   (Note for Agent: This top-level `Todo:` acts as the file's functional scope/manifesto, NOT a list of unfinished tasks to rewrite unless explicitly instructed).
2. Section Dividers:
   Group related functions using `# --- [Section Name] ---` and close with `# --- end of [Section Name] ---`.
3. Function Header (Only for non-trivial functions):
   State what the function does simply, followed by `input param` and `output` (or `Purpose`, `Input`, `Output`, `Why/Note`).

contoh dokumentasi di file (Template 1 - General File & Helper):
# Todo:
# -> handle business logic for auth
#     -> register user
#     -> forgot pw
# -> orchestrate schema, repo, and security

# --- helper or data handling (what this section does) -------------------------

# function to return authenticated user profile
# input param : user_id
# output      : payload json { id, role, is_active }
[code here - keep it simple, DRY, and modular. Only add inline comments if the logic/algorithm is complex]

# --- end of helper ------------------------------------------------------------

contoh dokumentasi di file (Template 2 - Detailed Function with Why/Note):
# --- [Section Name: e.g., Auth Helpers / Data Handling] -----------------------

# Purpose : Retrieve authenticated user profile and permissions
# Input   : user_id (string/UUID)
# Output  : JSON payload { id, role, status }
# Why/Note: Queries read-replica directly to bypass cache delay during login (Issue #42)
[Your modular code here - keep it DRY and simple]

# --- [End of Section Name] ----------------------------------------------------

contoh implementasi nyata di kode:
# --- Account Status Helpers ---------------------------------------------------

# Purpose : Suspend user access if subscription period has ended
# Input   : user_id (str), expiration_date (datetime)
# Output  : dict { "is_blocked": bool, "ui_message": str }
# Why/Note: Grace period of 24 hours is intentionally omitted for trial accounts
def evaluate_account_expiration(user_id: str, expiration_date: datetime) -> dict:
    if datetime.utcnow() > expiration_date:
        logger.info("Blocked")
        return {"is_blocked": True, "ui_message": "Blocked"}
        
    return {"is_blocked": False, "ui_message": "Active"}

# --- End of Account Status Helpers --------------------------------------------

Kode yang bersih (Self-Documenting Code) adalah wadah bumbu yang diberi label jelas: "Garam Laut", "Gula Pasir", "Lada Hitam". Koki baru tidak butuh buku panduan untuk tahu isi wadah tersebut.

Komentar buruk (Redundant Comments) adalah menempelkan kertas bertuliskan "Ini adalah garam yang rasanya asin untuk memasak" di atas wadah yang sudah bertuliskan "Garam". Ini hanya membuat dapur berantakan dan jika isinya diganti gula, orang sering lupa mengganti kertas penjelasannya (fenomena ini disebut Comment Rot atau pembusukan komentar).

Komentar Senior Developer (Contextual/Why Comments) adalah catatan peringatan di dekat kompor: "Gunakan api kecil pada kompor nomor 3 karena katup gasnya terlalu sensitif, sedang menunggu teknisi datang hari Jumat." Catatan ini menjelaskan alasan di balik keputusan yang terlihat aneh yang tidak bisa ditebak hanya dengan melihat kompornya.

use formal language, do not use informal language such as "lo/gue", do not use pronounce either, do not use unnecessary emojies too.

selalu tanya aku pakai /grillme

for fixing bugs or error:
1. you have to identify the error/bugs that i meant first, go ahead open the frontend and see the design, or test the backend untill you see the error. mapping the workflow, what cause the error before you try to solve it.
2. make sure to recheck and retest the error that i send you about.
3. ask me the intent if you wanna clarify the error and bugs
4. if you fix it, make sure the other code doesnt affect at all