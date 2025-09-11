import getConnection from "config/connect.mongo";
import "dotenv/config";
import ArticleTopic from "models/ArticleTopic";

interface CreateArticleTopicDto {
  name: string;
  slug: string;
  description?: string;
  image?: string;
  order?: number;
  isactive?: boolean;
  createdBy?: string;
}

interface UpdateArticleTopicDto extends Partial<CreateArticleTopicDto> {
  updatedBy?: string;
}

const findAllTopics = async () => {
  return await ArticleTopic.find().lean();
};

const createTopic = async (data: CreateArticleTopicDto) => {
  const topic = new ArticleTopic(data);
  return await topic.save();
};

const updateTopic = async (id: string, data: UpdateArticleTopicDto) => {
  return await ArticleTopic.findByIdAndUpdate(id, data, { new: true });
}

const updateTopicStatus = async (id: string) => {
  const topic = await ArticleTopic.findById(id);
  if (!topic) return null;

    topic.isactive = false;
    return await topic.save();
};

export {
    findAllTopics,
    createTopic,
    updateTopic,
    updateTopicStatus,
};
