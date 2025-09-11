import { NextFunction, Request, Response } from "express";
import { 
    findAllTopics,
    createTopic,
    updateTopic,
    updateTopicStatus
} from "services/articleTopic/articleTopic.services";

const getAllTopics = async (req: Request, res: Response) => {
    try {
      const topics = await findAllTopics();
      res.status(200).json({ success: true, data: topics });
    } catch (error) {
      res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

const postCreateTopic = async (req: Request, res: Response) => {
    try {
      const topic = await createTopic(req.body);
      res.status(201).json({ success: true, data: topic });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
};

const putUpdateTopic = async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const topic = await updateTopic(id, req.body);
      if (!topic) return res.status(404).json({ success: false, message: "Chủ đề không tồn tại" });
      res.json({ success: true, data: topic });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
};

const deleteTopic = async (req: Request, res: Response) => {
     try {
        const topic = await updateTopicStatus(req.params.id);
        if (!topic) return res.status(404).json({ message: "Không tìm thấy chủ đề" });
        res.json({ success: true, message: "Xóa thành công (soft delete)", data: topic });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export {
  getAllTopics,
  postCreateTopic,
  putUpdateTopic,
  deleteTopic,
};
