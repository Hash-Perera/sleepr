import { Model, Query, QueryFilter, Types, UpdateQuery } from 'mongoose';
import { AbstractDocument } from './abstract.schema';
import { Logger, NotFoundException } from '@nestjs/common';

export abstract class AbstractRepository<TDocument extends AbstractDocument> {
  protected abstract readonly logger: Logger;
  constructor(protected readonly model: Model<TDocument>) {}

  //! Create
  async create(document: Omit<TDocument, '_id'>): Promise<TDocument> {
    const createdDocument = new this.model({
      ...document,
      _id: new Types.ObjectId(),
    });
    return (await createdDocument.save()).toJSON() as unknown as TDocument;
  }

  //! Read One
  async findOne(queryFilter: QueryFilter<TDocument>): Promise<TDocument> {
    const document = await this.model
      .findOne(queryFilter)
      .lean<TDocument>(true);
    if (!document) {
      this.logger.warn(
        `Document not found with filter: ${JSON.stringify(queryFilter)}`,
      );
      throw new NotFoundException('Document not found ');
    }
    return document;
  }

  //! Read One and Update
  async findOneAndUpdate(
    queryFilter: QueryFilter<TDocument>,
    update: UpdateQuery<TDocument>,
  ): Promise<TDocument> {
    const document = await this.model
      .findOneAndUpdate(queryFilter, update, { new: true })
      .lean<TDocument>(true);
    if (!document) {
      this.logger.warn(
        `Document not found for update with filter: ${JSON.stringify(queryFilter)}`,
      );
      throw new NotFoundException('Document not found for update');
    }
    return document;
  }

  //! Read Many
  async find(queryFilter: QueryFilter<TDocument>): Promise<TDocument[]> {
    return this.model.find(queryFilter).lean<TDocument[]>(true);
  }

  //! Read and Delete
  async findOneAndDelete(
    queryFilter: QueryFilter<TDocument>,
  ): Promise<TDocument> {
    const document = await this.model
      .findOneAndDelete(queryFilter)
      .lean<TDocument>(true);
    if (!document) {
      this.logger.warn(
        `Document not found for deletion with filter: ${JSON.stringify(queryFilter)}`,
      );
      throw new NotFoundException('Document not found for deletion');
    }
    return document;
  }
}
