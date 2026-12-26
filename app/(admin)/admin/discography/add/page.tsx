'use client'

import { useState } from 'react'
import { useAddDocument } from '@/app/lib/utils/useAddDocument'
import { useRouter } from 'next/navigation'
import {
  DatePicker,
  Form,
  Input,
  Select,
  Upload,
  UploadFile,
  UploadProps,
  message,
} from 'antd'
import { DiscographyType } from '@/app/lib/types/firebase'
import { PlusOutlined } from '@ant-design/icons'

const { Option } = Select

const Page = () => {
  const router = useRouter()
  const [form] = Form.useForm<DiscographyType>()
  const [fileList, setFileList] = useState<UploadFile[]>([])
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const addDocument = useAddDocument()

  const propsImage: UploadProps = {
    onRemove: () => {
      setImageFile(null)
    },
    beforeUpload: (file) => {
      setImageFile(file)
      return false
    },
    accept: 'image/*',
    maxCount: 1,
  }

  const handleChange: UploadProps['onChange'] = ({ fileList: newFileList }) =>
    setFileList(newFileList)

  const uploadButton = (
    <button style={{ border: 0, background: 'none' }} type="button">
      <PlusOutlined />
      <div style={{ marginTop: 8 }}>Upload</div>
    </button>
  )

  const onFinish = async (values: DiscographyType) => {
    if (!imageFile) {
      message.warning('Please upload an album cover image!')
      return
    }

    setIsSubmitting(true)

    try {
      const formData = new FormData()
      formData.append('file', imageFile)

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      })

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}))
        throw new Error(errData.error || 'Image upload failed')
      }

      const { url, id } = await res.json()

      const releaseDate =
        values.releaseDate && typeof values.releaseDate !== 'string'
          ? (values.releaseDate as any).format('YYYY-MM-DD')
          : values.releaseDate

      await addDocument('discography', {
        ...values,
        image: url,
        imageAssetId: id,
        releaseDate,
      })

      message.success('Album added successfully!')
      router.push('/admin')
    } catch (error: any) {
      message.error('Add Album Failed: ' + error.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="w-full flex flex-col items-center mb-16">
      <h1 className="w-full text-center text-2xl font-bold my-8">
        Add New Album
      </h1>
      <div className="w-1/2 flex justify-center">
        <Form
          layout="vertical"
          form={form}
          onFinish={onFinish}
          className="w-[75%]"
        >
          <div className="flex">
            <Form.Item<DiscographyType>
              name="name"
              label="Album Name"
              rules={[
                { required: true, message: 'Please input the album name!' },
              ]}
              className="w-1/2 mr-2"
            >
              <Input className="h-12 rounded-lg" placeholder="Album Name" />
            </Form.Item>

            <Form.Item<DiscographyType>
              name="alternateName"
              label="Alternate Name"
              rules={[
                {
                  required: true,
                  message: 'Please input the album alternate name!',
                },
              ]}
              className="w-1/2"
            >
              <Input
                className="h-12 rounded-lg"
                placeholder="Album Alternate Name"
              />
            </Form.Item>
          </div>

          <Form.Item<DiscographyType>
            name="totalTrack"
            label="Total Track"
            rules={[
              {
                required: true,
                message: 'Please input the album total track!',
              },
            ]}
            className="w-1/2 mr-2"
          >
            <Input
              className="h-12 rounded-lg"
              placeholder="Album Total Track"
            />
          </Form.Item>

          <div className="flex">
            <Form.Item<DiscographyType>
              name="image"
              label="Album Cover"
              rules={[
                { required: true, message: 'Please upload the album cover!' },
              ]}
              className="w-1/2"
            >
              <Upload
                listType="picture-card"
                fileList={fileList}
                onChange={handleChange}
                {...propsImage}
              >
                {fileList.length >= 1 ? null : uploadButton}
              </Upload>
            </Form.Item>

            <Form.Item<DiscographyType>
              name="releaseDate"
              label="Release Date"
              rules={[
                {
                  required: true,
                  message: 'Please input the album release date!',
                },
              ]}
              className="w-1/2 mr-2"
            >
              <DatePicker className="w-full h-12 rounded-lg" />
            </Form.Item>
          </div>

          <div className="flex">
            <Form.Item<DiscographyType>
              name="type"
              label="Type"
              rules={[
                { required: true, message: 'Please input the album type' },
              ]}
              className="w-1/2 mr-2"
            >
              <Select
                style={{ width: '100%' }}
                className="h-12 rounded-lg"
                placeholder="Choose Release Type"
              >
                <Option key="Full Album" value="Full Album">
                  Full Album
                </Option>
                <Option key="Mini Album" value="Mini Album">
                  Mini Album
                </Option>
                <Option key="Special Album" value="Special Album">
                  Special Album
                </Option>
                <Option key="Single" value="Single">
                  Single
                </Option>
              </Select>
            </Form.Item>

            <Form.Item<DiscographyType>
              name="language"
              label="Language"
              rules={[
                { required: true, message: 'Please input the album language!' },
              ]}
              className="w-1/2"
            >
              <Select
                style={{ width: '100%' }}
                className="h-12 rounded-lg"
                placeholder="Choose Album Language"
              >
                <Option key="Korean" value="Korean">
                  Korean
                </Option>
                <Option key="Japanese" value="Japanese">
                  Japanese
                </Option>
                <Option key="English" value="English">
                  English
                </Option>
              </Select>
            </Form.Item>
          </div>

          <Form.Item<DiscographyType>
            name="video"
            label="Music Video Link"
            rules={[
              {
                required: true,
                message: 'Please input the album music video link!',
              },
            ]}
            className="w-1/2"
          >
            <Input
              className="h-12 rounded-lg"
              placeholder="Album Music Video Link"
            />
          </Form.Item>

          <Form.Item<DiscographyType>
            name="description"
            label="Description"
            rules={[
              {
                required: true,
                message: 'Please input the album description!',
              },
            ]}
          >
            <Input.TextArea
              className="h-12 rounded-lg"
              placeholder="Album Description"
              rows={8}
            />
          </Form.Item>

          <Form.Item>
            <button
              className="w-full px-4 py-2 rounded-md bg-primary-pink text-white text-lg disabled:opacity-50"
              type="submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Uploading...' : 'Add Album'}
            </button>
          </Form.Item>
        </Form>
      </div>
    </main>
  )
}

export default Page
