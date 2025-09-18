import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  Button,
  Form,
  Table,
  Badge,
  InputGroup,
  FormControl,
  Modal,
} from "react-bootstrap";

export default function ListPost() {
  const [posts, setPosts] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState(""); // ô input search
  const [showForm, setShowForm] = useState(false);
  const [showConfirmReset, setShowConfirmReset] = useState(false);
  const [showError, setShowError] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const [showBlockConfirm, setShowBlockConfirm] = useState(false);
  const [selectedPost, setSelectedPost] = useState<any | null>(null);

  const [isEdit, setIsEdit] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);

  const [formData, setFormData] = useState({
    title: "",
    image: "",
    content: "",
  });

  const API_URL = "http://localhost:8000/posts";

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = () => {
    axios
      .get(API_URL)
      .then((res) => setPosts(res.data))
      .catch((err) => console.error("Lỗi khi load dữ liệu:", err));
  };

  // Tìm kiếm theo tiêu đề
  const handleSearch = (value: string) => {
    setSearchTerm(value);
    if (!value.trim()) {
      fetchPosts();
      return;
    }
    axios
      .get(`${API_URL}?title_like=${value}`)
      .then((res) => setPosts(res.data))
      .catch((err) => console.error("Lỗi khi tìm kiếm:", err));
  };

  const handleOpenForm = () => {
    setIsEdit(false);
    setFormData({ title: "", image: "", content: "" });
    setShowForm(true);
  };
  const handleCloseForm = () => {
    setShowForm(false);
    setIsEdit(false);
    setEditId(null);
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleResetConfirm = () => {
    setShowConfirmReset(true);
  };

  const confirmReset = () => {
    setFormData({ title: "", image: "", content: "" });
    setShowConfirmReset(false);
  };

  const validateForm = () => {
    if (!formData.title.trim()) {
      setErrorMsg("Tên bài viết không được để trống");
      setShowError(true);
      return false;
    }
    if (!formData.image.trim()) {
      setErrorMsg("Hình ảnh không được để trống");
      setShowError(true);
      return false;
    }
    if (!formData.content.trim()) {
      setErrorMsg("Nội dung không được để trống");
      setShowError(true);
      return false;
    }

    const isDuplicate = posts.some(
      (post) =>
        post.title.toLowerCase() === formData.title.toLowerCase() &&
        post.id !== editId
    );
    if (isDuplicate) {
      setErrorMsg("Tên bài viết không được trùng");
      setShowError(true);
      return false;
    }

    return true;
  };

  const handlePublish = () => {
    if (!validateForm()) return;

    const newPost = {
      title: formData.title,
      image: formData.image,
      content: formData.content,
      date: new Date().toLocaleDateString(),
      status: "Đã xuất bản",
    };

    axios
      .post(API_URL, newPost)
      .then((res) => {
        setPosts([...posts, res.data]);
        handleCloseForm();
      })
      .catch((err) => console.error("Lỗi khi thêm bài:", err));
  };

  const handleEditClick = (post: any) => {
    setIsEdit(true);
    setEditId(post.id);
    setFormData({
      title: post.title,
      image: post.image,
      content: post.content || "",
    });
    setShowForm(true);
  };

  const handleUpdate = () => {
    if (!validateForm()) return;
    if (!editId) return;

    axios
      .patch(`${API_URL}/${editId}`, {
        title: formData.title,
        image: formData.image,
        content: formData.content,
      })
      .then(() => {
        fetchPosts();
        handleCloseForm();
      })
      .catch((err) => console.error("Lỗi khi cập nhật:", err));
  };

  const handleBlockClick = (post: any) => {
    setSelectedPost(post);
    setShowBlockConfirm(true);
  };

  const confirmBlock = () => {
    if (!selectedPost) return;

    const updatedStatus =
      selectedPost.status === "Đã xuất bản"
        ? "Ngừng xuất bản"
        : "Đã xuất bản";

    axios
      .patch(`${API_URL}/${selectedPost.id}`, { status: updatedStatus })
      .then(() => {
        fetchPosts();
        setShowBlockConfirm(false);
        setSelectedPost(null);
      })
      .catch((err) => console.error("Lỗi khi chặn/bỏ chặn:", err));
  };

  return (
    <div style={{ padding: "20px", fontFamily: "sans-serif" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: "15px",
        }}
      >
        <InputGroup style={{ width: "300px" }}>
          <FormControl
            placeholder="Nhập từ khóa tìm kiếm"
            value={searchTerm}
            onChange={(e) => handleSearch(e.target.value)}
          />
        </InputGroup>

        <Form.Select style={{ width: "200px", marginRight: "600px" }}>
          <option>Lọc bài viết</option>
          <option>Đã xuất bản</option>
          <option>Nháp</option>
        </Form.Select>

        <Button variant="primary" onClick={handleOpenForm}>
          Thêm mới bài viết
        </Button>
      </div>

      {/* 🔹 Luôn hiển thị header, chỉ thay tbody */}
      <Table bordered responsive>
        <thead>
          <tr>
            <th>STT</th>
            <th>Tiêu đề</th>
            <th>Hình ảnh</th>
            <th>Ngày viết</th>
            <th>Trạng thái</th>
            <th>Chức năng</th>
          </tr>
        </thead>
        <tbody>
          {posts.length === 0 ? (
            <tr>
              <td colSpan={6} style={{ textAlign: "center", color: "gray" }}>
                Không có kết quả tìm kiếm
              </td>
            </tr>
          ) : (
            posts.map((post, index) => (
              <tr key={post.id}>
                <td>{index + 1}</td>
                <td>{post.title}</td>
                <td>
                  <img
                    src={post.image}
                    alt={post.title}
                    style={{
                      width: "50px",
                      height: "50px",
                      borderRadius: "50%",
                    }}
                  />
                </td>
                <td>{post.date}</td>
                <td>
                  <Badge
                    bg="light"
                    style={{
                      marginRight: "5px",
                      color:
                        post.status === "Đã xuất bản" ? "#5db13a" : "#d63b47",
                      border:
                        post.status === "Đã xuất bản"
                          ? "1px solid #c9f0ab"
                          : "1px solid #ffb8b4",
                    }}
                  >
                    {post.status}
                  </Badge>
                </td>
                <td>
                  <Button
                    variant="warning"
                    size="sm"
                    style={{ marginRight: "5px", color: "white" }}
                    onClick={() => handleBlockClick(post)}
                  >
                    {post.status === "Đã xuất bản" ? "Chặn" : "Bỏ chặn"}
                  </Button>
                  <Button
                    size="sm"
                    style={{
                      marginRight: "5px",
                      color: "orange",
                      border: "1px solid #ffdfa9",
                      background: "#fff7e6",
                    }}
                    onClick={() => handleEditClick(post)}
                  >
                    Sửa
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    style={{
                      marginRight: "5px",
                      color: "#d63b47",
                      border: "1px solid #ffb8b4",
                      background: "#fff1f0",
                    }}
                  >
                    Xóa
                  </Button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </Table>

      {/* Modal thêm/sửa */}
      <Modal show={showForm} onHide={handleCloseForm} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            {isEdit ? "Cập nhật bài viết" : "Thêm mới bài viết"}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Tên bài viết</Form.Label>
              <Form.Control
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Hình ảnh</Form.Label>
              <Form.Control
                type="text"
                name="image"
                value={formData.image}
                onChange={handleChange}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Nội dung</Form.Label>
              <Form.Control
                as="textarea"
                rows={4}
                name="content"
                value={formData.content}
                onChange={handleChange}
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          {!isEdit && (
            <Button variant="secondary" onClick={handleResetConfirm}>
              Làm mới
            </Button>
          )}
          <Button variant="light" onClick={handleCloseForm}>
            Hủy
          </Button>
          {isEdit ? (
            <Button variant="primary" onClick={handleUpdate}>
              Cập nhật
            </Button>
          ) : (
            <Button variant="primary" onClick={handlePublish}>
              Xuất bản
            </Button>
          )}
        </Modal.Footer>
      </Modal>

      {/* Modal confirm reset */}
      <Modal
        show={showConfirmReset}
        onHide={() => setShowConfirmReset(false)}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>Xác nhận</Modal.Title>
        </Modal.Header>
        <Modal.Body>Bạn có chắc muốn xóa hết dữ liệu trong form?</Modal.Body>
        <Modal.Footer>
          <Button
            variant="secondary"
            onClick={() => setShowConfirmReset(false)}
          >
            Hủy
          </Button>
          <Button variant="danger" onClick={confirmReset}>
            Xóa
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Modal lỗi */}
      <Modal show={showError} onHide={() => setShowError(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Cảnh báo</Modal.Title>
        </Modal.Header>
        <Modal.Body>{errorMsg}</Modal.Body>
        <Modal.Footer>
          <Button variant="light" onClick={() => setShowError(false)}>
            Hủy
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Modal block/bỏ block */}
      <Modal
        show={showBlockConfirm}
        onHide={() => setShowBlockConfirm(false)}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>Xác nhận</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          Bạn có chắc muốn{" "}
          {selectedPost?.status === "Đã xuất bản" ? "chặn" : "bỏ chặn"} bài viết?
        </Modal.Body>
        <Modal.Footer>
          <Button variant="light" onClick={() => setShowBlockConfirm(false)}>
            Hủy
          </Button>
          <Button variant="primary" onClick={confirmBlock}>
            Xác nhận
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}
