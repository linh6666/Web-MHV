# Ảnh cho các tab ở màn hình chi tiết công trình và tiện ích

| Tab | Thư mục |
| --- | --- |
| Mặt bằng | `mat-bang` |
| Mặt đứng | `mat-dung` |
| Ảnh thực tế | `anh-thuc-te` |

Bên trong, tạo thư mục theo tên công trình rồi tới tên hạng mục, đúng như tên hiện trên màn hình:

    mat-bang/Sunshine Empire/Biệt thự song lập/1.jpg
    mat-bang/Sunshine Empire/1.jpg

Tiện ích cũng vậy: tên nhóm tiện ích rồi tới tên hạng mục (nhóm không chia hạng mục thì đặt thẳng):

    anh-thuc-te/<Nhóm tiện ích>/<Hạng mục>/1.jpg

- Ảnh đặt thẳng trong thư mục công trình, nhóm tiện ích dùng cho mọi hạng mục chưa có ảnh riêng.
- Tên thư mục không phân biệt chữ hoa, dấu tiếng Việt, khoảng trắng và ký tự đặc biệt.
- Nhận jpg, jpeg, png, webp, gif; xếp theo tên file (1, 2, ... 10).
- Trên máy chủ, thêm ảnh xong phải build lại thì ảnh mới hiện.
